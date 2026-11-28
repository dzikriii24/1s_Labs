import os
import json

os.environ["DATABASE_URL"] = "sqlite:///./wpscout_test.db"
if os.path.exists("./wpscout_test.db"):
    os.remove("./wpscout_test.db")

from fastapi.testclient import TestClient
from app.main import app
from app.core.safety import normalize_domain, is_ip_safe
from app.core.vault_crypto import encrypt_secret, decrypt_secret, generate_secure_password
from app.services.export.csv_exporter import sanitize_csv_value


def run_all_tests():
    # 1. Domain Normalization & SSRF Protection
    assert normalize_domain("https://www.Example.COM/wp-admin/install.php?step=1") == "example.com"
    assert normalize_domain("http://127.0.0.1:8080/admin") is None
    assert normalize_domain("internal.local") is None
    assert is_ip_safe("127.0.0.1") is False
    assert is_ip_safe("169.254.169.254") is False
    assert is_ip_safe("192.168.1.1") is False
    assert is_ip_safe("8.8.8.8") is True

    # 2. Credential Vault AES-256-GCM Encryption & CSPRNG Password Generation
    enc = encrypt_secret("SuperSecretAppPwd123!", aad="domain:1|user:admin")
    assert enc.startswith("v1:")
    assert "SuperSecretAppPwd123!" not in enc
    assert decrypt_secret(enc, aad="domain:1|user:admin") == "SuperSecretAppPwd123!"
    gen_pwd = generate_secure_password(20)
    assert len(gen_pwd) == 20

    # 3. CSV Formula Injection Escaping
    assert sanitize_csv_value("=CMD()") == "'=CMD()"
    assert sanitize_csv_value("+HYPERLINK()") == "'+HYPERLINK()"

    # 4. End-to-End API & Access Intelligence Workflows
    with TestClient(app) as client:
        login = client.post(
            "/api/auth/login",
            json={"username": "admin", "password": "WPScout@1sLabs2026!"},
        ).json()
        headers = {"Authorization": f"Bearer {login['access_token']}"}

        # Existing features check
        qp = client.post(
            "/api/discovery/query-preview",
            json={
                "keyword": "universitas",
                "operator": "inurl:wp-content",
                "target_tld": ".ac.id",
                "excluded_keywords": "login,staging",
                "provider": "crt_sh",
            },
            headers=headers,
        )
        assert qp.status_code == 200

        # Access Intelligence Overview & Audit Table
        ov = client.get("/api/access/overview", headers=headers)
        assert ov.status_code == 200, ov.text
        assert "statistics" in ov.json()

        tbl = client.get("/api/access/audit/table", headers=headers)
        assert tbl.status_code == 200, tbl.text
        rows = tbl.json()["rows"]
        assert len(rows) > 0

        # Find an unauthorized domain and verify server-side enforcement blocks credentials & provisioning
        unauth_row = next((r for r in rows if r["authorization_status"] in ("Not Authorized", "Pending Verification")), None)
        if unauth_row:
            deny_cred = client.post(
                "/api/access/credentials",
                json={
                    "domain_id": unauth_row["domain_id"],
                    "username": "wpadmin",
                    "password": "SomePassword123!",
                    "credential_owner": "Test",
                },
                headers=headers,
            )
            assert deny_cred.status_code == 403, f"Expected 403 for unauthorized site, got {deny_cred.status_code}"

            deny_prov = client.post(
                f"/api/access/websites/{unauth_row['domain_id']}/accounts",
                json={
                    "username": "newuser",
                    "email": "newuser@example.com",
                    "display_name": "New User",
                    "requested_role": "subscriber",
                    "confirm_creation": True,
                },
                headers=headers,
            )
            assert deny_prov.status_code == 403

        # Test Authorization Lifecycle + Credential Vault + Re-auth Reveal + Rotation + Handover + Audit Logs
        auth_row = next((r for r in rows if r["authorization_status"] == "Verified Ownership"), rows[0])
        target_domain_id = auth_row["domain_id"]

        # Create/Update Authorization & Approve if needed for test
        if auth_row["authorization_status"] != "Verified Ownership":
            c_auth = client.post(
                "/api/access/authorization",
                json={
                    "domain_id": target_domain_id,
                    "owner_reference": "Automated Verification Test",
                    "verification_method": "Admin Approval",
                    "expires_in_days": 30,
                },
                headers=headers,
            )
            assert c_auth.status_code == 200
            auth_id = c_auth.json()["authorization"]["id"]
            v_auth = client.post(
                f"/api/access/authorization/{auth_id}/verify",
                json={"mode": "admin_approval"},
                headers=headers,
            )
            assert v_auth.status_code == 200 and v_auth.json()["verified"] is True

        # Store Encrypted Credential
        c_cred = client.post(
            "/api/access/credentials",
            json={
                "domain_id": target_domain_id,
                "username": "test_ops_user",
                "password": "VaultTestSecret#2026",
                "auth_type": "application_password",
                "account_role": "editor",
                "account_description": "Automated verification vault test",
                "credential_owner": "1sLabs QA",
            },
            headers=headers,
        )
        assert c_cred.status_code == 200, c_cred.text
        cred_data = c_cred.json()["credential"]
        cred_id = cred_data["id"]
        # Ensure plaintext password is never returned in ordinary API responses
        assert "VaultTestSecret#2026" not in json.dumps(cred_data)
        assert cred_data["password_masked"] == "••••••••••••"

        list_creds = client.get("/api/access/credentials", headers=headers)
        assert list_creds.status_code == 200
        assert "VaultTestSecret#2026" not in list_creds.text

        # Reveal must fail with wrong password
        bad_reveal = client.post(
            f"/api/access/credentials/{cred_id}/reveal",
            json={"current_password": "WrongPassword!"},
            headers=headers,
        )
        assert bad_reveal.status_code == 403

        # Reveal must succeed with valid administrator password
        ok_reveal = client.post(
            f"/api/access/credentials/{cred_id}/reveal",
            json={"current_password": "WPScout@1sLabs2026!", "reason": "QA Test"},
            headers=headers,
        )
        assert ok_reveal.status_code == 200
        assert ok_reveal.json()["secret_value"] == "VaultTestSecret#2026"

        # Rotate secret
        rot = client.put(
            f"/api/access/credentials/{cred_id}",
            json={"password": "RotatedSecret#2026!"},
            headers=headers,
        )
        assert rot.status_code == 200
        ok_reveal_2 = client.post(
            f"/api/access/credentials/{cred_id}/reveal",
            json={"current_password": "WPScout@1sLabs2026!"},
            headers=headers,
        )
        assert ok_reveal_2.json()["secret_value"] == "RotatedSecret#2026!"

        # Test Handover Create & Single-View Redeem
        ho = client.post(
            f"/api/access/credentials/{cred_id}/handover",
            json={
                "recipient_label": "Client Lead",
                "expires_in_minutes": 30,
                "max_views": 1,
                "current_password": "WPScout@1sLabs2026!",
            },
            headers=headers,
        )
        assert ho.status_code == 200
        ho_token = ho.json()["handover_token"]
        redeem = client.post(
            f"/api/access/handovers/{ho_token}/redeem",
            json={"current_password": "WPScout@1sLabs2026!"},
            headers=headers,
        )
        assert redeem.status_code == 200 and redeem.json()["secret_value"] == "RotatedSecret#2026!"
        # Second view must fail (single-view burn)
        redeem2 = client.post(
            f"/api/access/handovers/{ho_token}/redeem",
            json={"current_password": "WPScout@1sLabs2026!"},
            headers=headers,
        )
        assert redeem2.status_code == 410

        # Delete test credential
        del_cred = client.delete(f"/api/access/credentials/{cred_id}", headers=headers)
        assert del_cred.status_code == 200

        # Verify audit logs contain zero plaintext secrets
        audit_hist = client.get("/api/access/audit/history", headers=headers)
        assert audit_hist.status_code == 200
        assert "VaultTestSecret#2026" not in audit_hist.text
        assert "RotatedSecret#2026!" not in audit_hist.text

        # Test Access Audit CSV Export (never exports passwords)
        csv_access = client.post(
            "/api/export/csv",
            json={"export_type": "access_audit", "preview_only": False},
            headers=headers,
        )
        assert csv_access.status_code == 200
        assert "Authorization Status" in csv_access.text
        assert "Password" not in csv_access.text.splitlines()[0]

        # 5. RBAC + Assessment Authorization Gate + Backlink Relevance & Workflow + Activity Logs
        from app.services.backlinks.relevance import compute_backlink_relevance_and_preview

        rel = compute_backlink_relevance_and_preview(
            article_title="WordPress Security Hardening and Monitoring Guide",
            article_content=(
                "Securing production WordPress deployments involves regular vulnerability scanning, "
                "tracking core and plugin versions, and verifying HTTP security headers. By applying "
                "continuous WordPress security posture analysis, teams avoid silent misconfigurations "
                "and keep editorial platforms healthy over time."
            ),
            target_url="https://1slabs.my.id/wpscout",
            anchor_text="WordPress security posture analysis",
            target_keywords="wordpress,security,headers",
            placement_type="contextual",
            rel_attribute="dofollow",
        )
        assert rel["valid"] is True and rel["relevance_score"] >= 70
        assert 'href="https://1slabs.my.id/wpscout"' in rel["preview_html"]

        # Create Viewer RBAC user & verify Viewer cannot start assessment (403)
        u_create = client.post(
            "/api/auth/users",
            json={
                "username": "qa_viewer",
                "email": "viewer@1slabs.my.id",
                "full_name": "QA Viewer",
                "role": "Viewer",
                "password": "ViewerPass#2026!",
            },
            headers=headers,
        )
        assert u_create.status_code == 200, u_create.text
        v_login = client.post(
            "/api/auth/login",
            json={"username": "qa_viewer", "password": "ViewerPass#2026!"},
        ).json()
        v_headers = {"Authorization": f"Bearer {v_login['access_token']}"}
        deny_viewer = client.post(
            "/api/assessments/run",
            json={"domain_id": auth_row["domain_id"], "confirm_authorized": True},
            headers=v_headers,
        )
        assert deny_viewer.status_code == 403

        # Unauthorized site must be blocked from assessment by Admin too
        if unauth_row:
            deny_unauth_assess = client.post(
                "/api/assessments/run",
                json={"domain_id": unauth_row["domain_id"], "confirm_authorized": True},
                headers=headers,
            )
            assert deny_unauth_assess.status_code == 403

        # Authorized Backlink Campaign Gate & Workflow Check
        if unauth_row:
            deny_camp = client.post(
                "/api/backlinks/campaigns",
                json={
                    "name": "Should Fail",
                    "domain_id": unauth_row["domain_id"],
                    "target_url": "https://1slabs.my.id/",
                    "anchor_text": "1sLabs",
                    "article_title": "Test Title Here",
                    "article_content": " ".join(["wordpress"] * 35),
                },
                headers=headers,
            )
            assert deny_camp.status_code == 403

        ok_camp = client.post(
            "/api/backlinks/campaigns",
            json={
                "name": "WPScout Authorized QA Campaign",
                "domain_id": auth_row["domain_id"],
                "target_url": "https://1slabs.my.id/wpscout",
                "anchor_text": "WPScout platform",
                "placement_type": "contextual",
                "rel_attribute": "dofollow",
                "article_title": "Automated Security Governance with WPScout",
                "target_keywords": "wpscout,security,wordpress",
                "article_content": "Modern WordPress operations rely on structured posture checks, " * 6,
                "publish_mode": "draft",
                "editorial_approved": False,
            },
            headers=headers,
        )
        assert ok_camp.status_code == 200, ok_camp.text
        camp_id = ok_camp.json()["campaign"]["id"]
        # Direct publish must be rejected without editorial approval (403)
        unapproved_pub = client.post(
            "/api/backlinks/publish",
            json={"campaign_id": camp_id, "publish_mode": "publish", "confirm_publish": True},
            headers=headers,
        )
        assert unapproved_pub.status_code == 403

        approve_res = client.put(f"/api/backlinks/campaigns/{camp_id}/approve", headers=headers)
        assert approve_res.status_code == 200 and approve_res.json()["campaign"]["editorial_approved"] is True

        # Check Unified Endpoints: Assessment Overview, Sandbox Lab, Activity Logs, Workflow
        assert client.get("/api/assessments/overview", headers=headers).status_code == 200
        assert client.get("/api/assessments/targets", headers=headers).status_code == 200
        assert client.get(f"/api/assessments/workflow/{auth_row['domain_id']}", headers=headers).status_code == 200
        assert client.get("/api/lab/sandbox", headers=headers).status_code == 200
        assert client.get("/api/backlinks/connections", headers=headers).status_code == 200
        assert client.get("/api/backlinks/monitors", headers=headers).status_code == 200
        act = client.get("/api/activity-logs", headers=headers)
        assert act.status_code == 200 and act.json()["total"] > 0

        print("ALL ACCESS INTELLIGENCE, SECURITY LAB & BACKLINK TESTS PASSED!")


if __name__ == "__main__":
    run_all_tests()
