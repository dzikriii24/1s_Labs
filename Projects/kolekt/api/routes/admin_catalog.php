<?php
declare(strict_types=1);

function handleAdminCatalogRoute(PDO $pdo, array $admin, string $route, string $method): bool
{
    // ------------------------------------------------------------------
    // A. Products Export / Import Template / Import / Bulk
    // ------------------------------------------------------------------
    if ($route === '/admin/products/export' && $method === 'GET') {
        requirePermission($admin, 'products');
        $rows = $pdo->query("
            SELECT p.id, p.name, p.slug, p.sku, c.slug AS category_slug, b.slug AS brand_slug, cl.slug AS club_slug,
                   p.season, p.product_type, p.color, p.material, p.price, p.currency,
                   p.stock_status, p.condition_status, p.authenticity_status,
                   p.status, p.is_featured, p.short_description, p.description,
                   (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS primary_image_url
            FROM products p
            INNER JOIN categories c ON c.id = p.category_id
            LEFT JOIN brands b ON b.id = p.brand_id
            LEFT JOIN clubs cl ON cl.id = p.club_id
            ORDER BY p.id ASC
        ")->fetchAll();

        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="kolekt-products-' . gmdate('Ymd') . '.csv"');
        $out = fopen('php://output', 'w');
        $headers = ['id', 'name', 'slug', 'sku', 'category_slug', 'brand_slug', 'club_slug', 'season', 'product_type', 'color', 'material', 'price', 'currency', 'stock_status', 'condition_status', 'authenticity_status', 'status', 'is_featured', 'short_description', 'description', 'primary_image_url'];
        fputcsv($out, $headers);
        foreach ($rows as $r) {
            fputcsv($out, array_map(static fn($h) => csvCell($r[$h] ?? ''), $headers));
        }
        fclose($out);
        logActivity($pdo, $admin, 'products_exported', 'product', null, 'Exported ' . count($rows) . ' products to CSV');
        exit;
    }

    if ($route === '/admin/products/import-template' && $method === 'GET') {
        requirePermission($admin, 'products');
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="kolekt-import-template.csv"');
        $out = fopen('php://output', 'w');
        fputcsv($out, ['name', 'slug', 'sku', 'category_slug', 'brand_slug', 'club_slug', 'season', 'product_type', 'color', 'material', 'price', 'currency', 'stock_status', 'condition_status', 'authenticity_status', 'status', 'is_featured', 'short_description', 'description', 'image_url']);
        fputcsv($out, ['Example Home Jersey 2025/26', 'example-home-jersey-25-26', 'SKU-001', 'football-jerseys', 'adidas', 'manchester-united', '2025/2026', 'Home Jersey', 'Red', '100% Recycled Polyester', '1299000', 'IDR', 'Available', 'Brand New', 'Official Replica', 'draft', '0', 'Short product summary.', 'Full product description here.', '']);
        fclose($out);
        exit;
    }

    if ($route === '/admin/products/import' && $method === 'POST') {
        requirePermission($admin, 'products');
        if (empty($_FILES['file']) || ($_FILES['file']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            sendError('Please upload a valid CSV file.', 400);
        }
        $tmp = (string)$_FILES['file']['tmp_name'];
        $handle = fopen($tmp, 'r');
        if (!$handle) sendError('Unable to read uploaded CSV.', 400);

        $headerRow = fgetcsv($handle);
        if (!$headerRow || !in_array('name', $headerRow, true) || !in_array('category_slug', $headerRow, true)) {
            fclose($handle);
            sendError('CSV must include at least "name" and "category_slug" columns.', 400);
        }

        $cats = $pdo->query('SELECT slug, id FROM categories')->fetchAll(PDO::FETCH_KEY_PAIR);
        $brands = $pdo->query('SELECT slug, id FROM brands')->fetchAll(PDO::FETCH_KEY_PAIR);
        $clubs = $pdo->query('SELECT slug, id FROM clubs')->fetchAll(PDO::FETCH_KEY_PAIR);

        $created = 0;
        $errors = [];
        $lineNum = 1;

        while (($cols = fgetcsv($handle)) !== false) {
            $lineNum++;
            if (count($cols) === 1 && trim((string)$cols[0]) === '') continue;
            $row = [];
            foreach ($headerRow as $i => $h) {
                $row[trim((string)$h)] = trim((string)($cols[$i] ?? ''));
            }
            $name = cleanString($row['name'] ?? null, 200);
            $catId = $cats[$row['category_slug'] ?? ''] ?? null;
            if (!$name || !$catId) {
                $errors[] = "Row {$lineNum}: missing valid name or category_slug ({$row['category_slug']}).";
                continue;
            }
            $slug = uniqueSlug($pdo, 'products', $row['slug'] !== '' ? $row['slug'] : $name);
            $status = in_array($row['status'] ?? 'draft', ['published', 'draft', 'archived'], true) ? ($row['status'] ?: 'draft') : 'draft';
            $isPub = $status === 'published' ? 1 : 0;
            $price = ($row['price'] ?? '') !== '' && is_numeric($row['price']) ? (float)$row['price'] : null;

            $stmt = $pdo->prepare('
                INSERT INTO products (category_id, brand_id, club_id, name, slug, sku, season, product_type, color, material, short_description, description, price, currency, stock_status, condition_status, authenticity_status, is_featured, is_published, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                (int)$catId,
                isset($brands[$row['brand_slug'] ?? '']) ? (int)$brands[$row['brand_slug']] : null,
                isset($clubs[$row['club_slug'] ?? '']) ? (int)$clubs[$row['club_slug']] : null,
                $name, $slug,
                cleanString($row['sku'] ?? null, 80),
                cleanString($row['season'] ?? null, 40),
                cleanString($row['product_type'] ?? null, 80),
                cleanString($row['color'] ?? null, 80),
                cleanString($row['material'] ?? null, 160),
                cleanString($row['short_description'] ?? null, 400),
                cleanString($row['description'] ?? null, 4000),
                $price,
                cleanString($row['currency'] ?? 'IDR', 10) ?: 'IDR',
                cleanString($row['stock_status'] ?? null, 60),
                cleanString($row['condition_status'] ?? null, 60),
                cleanString($row['authenticity_status'] ?? null, 80),
                !empty($row['is_featured']) ? 1 : 0,
                $isPub,
                $status,
            ]);
            $pid = (int)$pdo->lastInsertId();
            $imgUrl = cleanUrl($row['image_url'] ?? null, true);
            if ($imgUrl) {
                $pdo->prepare('INSERT INTO product_images (product_id, image_url, alt_text, is_primary, sort_order, permission_status) VALUES (?, ?, ?, 1, 1, "authorized")')
                    ->execute([$pid, $imgUrl, $name]);
            }
            $created++;
        }
        fclose($handle);
        invalidateCmsCache();
        logActivity($pdo, $admin, 'products_imported', 'product', null, "Imported {$created} products from CSV (" . count($errors) . " errors)");
        sendJson(['ok' => true, 'created' => $created, 'errors' => $errors]);
    }

    if ($route === '/admin/products/bulk' && $method === 'POST') {
        requirePermission($admin, 'products');
        $body = readJsonBody();
        $ids = array_values(array_filter(array_map('intval', $body['ids'] ?? []), static fn(int $id): bool => $id > 0));
        $action = (string)($body['action'] ?? '');
        if (empty($ids)) sendError('No products selected.', 400);

        $ph = implode(',', array_fill(0, count($ids), '?'));
        if ($action === 'publish') {
            $pdo->prepare("UPDATE products SET is_published = 1, status = 'published' WHERE id IN ({$ph})")->execute($ids);
        } elseif ($action === 'unpublish' || $action === 'draft') {
            $pdo->prepare("UPDATE products SET is_published = 0, status = 'draft' WHERE id IN ({$ph})")->execute($ids);
        } elseif ($action === 'archive') {
            $pdo->prepare("UPDATE products SET is_published = 0, status = 'archived' WHERE id IN ({$ph})")->execute($ids);
        } elseif ($action === 'assign_category') {
            $catId = (int)($body['category_id'] ?? 0);
            if ($catId <= 0) sendError('Valid category_id is required.', 400);
            $pdo->prepare("UPDATE products SET category_id = ? WHERE id IN ({$ph})")->execute(array_merge([$catId], $ids));
        } elseif ($action === 'delete') {
            $pdo->prepare("DELETE FROM products WHERE id IN ({$ph})")->execute($ids);
        } else {
            sendError('Unsupported bulk action.', 400);
        }
        invalidateCmsCache();
        logActivity($pdo, $admin, 'products_bulk_' . $action, 'product', null, "Bulk '{$action}' on " . count($ids) . ' products');
        sendJson(['ok' => true, 'affected' => count($ids)]);
    }

    // ------------------------------------------------------------------
    // B. Products CRUD & Duplicate
    // ------------------------------------------------------------------
    if ($route === '/admin/products') {
        requirePermission($admin, 'products');
        if ($method === 'GET') {
            $where = ['1 = 1'];
            $params = [];
            if (!empty($_GET['q'])) {
                $like = '%' . trim((string)$_GET['q']) . '%';
                $where[] = '(p.name LIKE ? OR p.sku LIKE ? OR p.slug LIKE ? OR cl.name LIKE ? OR b.name LIKE ?)';
                array_push($params, $like, $like, $like, $like, $like);
            }
            if (!empty($_GET['category_id'])) {
                $where[] = 'p.category_id = ?';
                $params[] = (int)$_GET['category_id'];
            }
            if (!empty($_GET['brand_id'])) {
                $where[] = 'p.brand_id = ?';
                $params[] = (int)$_GET['brand_id'];
            }
            if (!empty($_GET['club_id'])) {
                $where[] = 'p.club_id = ?';
                $params[] = (int)$_GET['club_id'];
            }
            if (!empty($_GET['status']) && in_array($_GET['status'], ['published', 'draft', 'archived'], true)) {
                $where[] = 'p.status = ?';
                $params[] = $_GET['status'];
            }
            if (isset($_GET['featured']) && $_GET['featured'] !== '') {
                $where[] = 'p.is_featured = ?';
                $params[] = $_GET['featured'] === '1' ? 1 : 0;
            }

            $sort = (string)($_GET['sort'] ?? 'updated_desc');
            $order = match ($sort) {
                'name_asc' => 'p.name ASC',
                'price_asc' => '(p.price IS NULL) ASC, p.price ASC',
                'price_desc' => '(p.price IS NULL) ASC, p.price DESC',
                'newest' => 'p.created_at DESC, p.id DESC',
                default => 'p.updated_at DESC, p.id DESC',
            };

            $page = max(1, (int)($_GET['page'] ?? 1));
            $limit = min(50, max(5, (int)($_GET['limit'] ?? 15)));
            $offset = ($page - 1) * $limit;

            $whereSql = implode(' AND ', $where);
            $cnt = $pdo->prepare("SELECT COUNT(*) FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN clubs cl ON cl.id = p.club_id WHERE {$whereSql}");
            $cnt->execute($params);
            $total = (int)$cnt->fetchColumn();

            $stmt = $pdo->prepare("
                SELECT p.*, c.name AS category_name, b.name AS brand_name, cl.name AS club_name,
                       (SELECT image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS primary_image
                FROM products p
                INNER JOIN categories c ON c.id = p.category_id
                LEFT JOIN brands b ON b.id = p.brand_id
                LEFT JOIN clubs cl ON cl.id = p.club_id
                WHERE {$whereSql}
                ORDER BY {$order}
                LIMIT {$limit} OFFSET {$offset}
            ");
            $stmt->execute($params);
            $items = array_map(static function (array $r): array {
                $r['id'] = (int)$r['id'];
                $r['category_id'] = (int)$r['category_id'];
                $r['brand_id'] = $r['brand_id'] !== null ? (int)$r['brand_id'] : null;
                $r['club_id'] = $r['club_id'] !== null ? (int)$r['club_id'] : null;
                $r['size_chart_id'] = $r['size_chart_id'] !== null ? (int)$r['size_chart_id'] : null;
                $r['price'] = $r['price'] !== null ? (float)$r['price'] : null;
                $r['is_featured'] = (bool)$r['is_featured'];
                $r['is_published'] = (bool)$r['is_published'];
                return $r;
            }, $stmt->fetchAll());

            sendJson([
                'ok' => true,
                'products' => $items,
                'pagination' => ['page' => $page, 'limit' => $limit, 'total' => $total, 'total_pages' => $total > 0 ? (int)ceil($total / $limit) : 0],
            ]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $id = saveProductRecord($pdo, null, $body);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'product_created', 'product', (string)$id, 'Created product: ' . (string)($body['name'] ?? "#{$id}"));
            sendJson(['ok' => true, 'id' => $id], 201);
        }
        return true;
    }

    if (preg_match('#^/admin/products/(\d+)/duplicate$#', $route, $m) && $method === 'POST') {
        requirePermission($admin, 'products');
        $srcId = (int)$m[1];
        $stmt = $pdo->prepare('SELECT * FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$srcId]);
        $src = $stmt->fetch();
        if (!$src) sendError('Product not found.', 404);

        $newSlug = uniqueSlug($pdo, 'products', $src['slug'] . '-copy');
        $newName = $src['name'] . ' (Copy)';
        $pdo->beginTransaction();
        try {
            $ins = $pdo->prepare('
                INSERT INTO products (category_id, brand_id, club_id, size_chart_id, name, slug, sku, badge, season, product_type, color, material, short_description, description, price, currency, stock_status, condition_status, authenticity_status, external_url, whatsapp_number, seo_title, seo_description, is_featured, is_published, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, "draft")
            ');
            $ins->execute([
                $src['category_id'], $src['brand_id'], $src['club_id'], $src['size_chart_id'],
                $newName, $newSlug, $src['sku'] ? $src['sku'] . '-COPY' : null, $src['badge'],
                $src['season'], $src['product_type'], $src['color'], $src['material'],
                $src['short_description'], $src['description'], $src['price'], $src['currency'],
                $src['stock_status'], $src['condition_status'], $src['authenticity_status'],
                $src['external_url'], $src['whatsapp_number'], $src['seo_title'], $src['seo_description'],
            ]);
            $newId = (int)$pdo->lastInsertId();

            foreach ($pdo->query("SELECT * FROM product_images WHERE product_id = {$srcId} ORDER BY sort_order ASC")->fetchAll() as $img) {
                $pdo->prepare('INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
                    ->execute([$newId, $img['image_url'], $img['alt_text'], $img['source_url'], $img['source_platform'], $img['attribution'], $img['permission_status'], $img['is_primary'], $img['sort_order']]);
            }
            foreach ($pdo->query("SELECT * FROM product_attributes WHERE product_id = {$srcId} ORDER BY sort_order ASC")->fetchAll() as $attr) {
                $pdo->prepare('INSERT INTO product_attributes (product_id, attribute_name, attribute_value, sort_order) VALUES (?, ?, ?, ?)')
                    ->execute([$newId, $attr['attribute_name'], $attr['attribute_value'], $attr['sort_order']]);
            }
            foreach ($pdo->query("SELECT * FROM product_variants WHERE product_id = {$srcId} ORDER BY sort_order ASC")->fetchAll() as $var) {
                $pdo->prepare('INSERT INTO product_variants (product_id, variant_group, variant_label, is_available, price_override, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
                    ->execute([$newId, $var['variant_group'], $var['variant_label'], $var['is_available'], $var['price_override'], $var['sort_order']]);
            }
            $pdo->commit();
            logActivity($pdo, $admin, 'product_duplicated', 'product', (string)$newId, "Duplicated #{$srcId} -> {$newName}");
            sendJson(['ok' => true, 'id' => $newId, 'slug' => $newSlug], 201);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
    }

    if (preg_match('#^/admin/products/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'products');
        $pid = (int)$m[1];
        if ($method === 'GET') {
            $stmt = $pdo->prepare('SELECT * FROM products WHERE id = ? LIMIT 1');
            $stmt->execute([$pid]);
            $p = $stmt->fetch();
            if (!$p) sendError('Product not found.', 404);
            $p['id'] = (int)$p['id'];
            $p['category_id'] = (int)$p['category_id'];
            $p['brand_id'] = $p['brand_id'] !== null ? (int)$p['brand_id'] : null;
            $p['club_id'] = $p['club_id'] !== null ? (int)$p['club_id'] : null;
            $p['size_chart_id'] = $p['size_chart_id'] !== null ? (int)$p['size_chart_id'] : null;
            $p['price'] = $p['price'] !== null ? (float)$p['price'] : null;
            $p['is_featured'] = (bool)$p['is_featured'];
            $p['is_published'] = (bool)$p['is_published'];

            $imgs = $pdo->prepare('SELECT * FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC, id ASC');
            $imgs->execute([$pid]);
            $p['images'] = array_map(static function (array $img): array {
                $img['id'] = (int)$img['id'];
                $img['is_primary'] = (bool)$img['is_primary'];
                $img['sort_order'] = (int)$img['sort_order'];
                return $img;
            }, $imgs->fetchAll());

            $attrs = $pdo->prepare('SELECT * FROM product_attributes WHERE product_id = ? ORDER BY sort_order ASC, id ASC');
            $attrs->execute([$pid]);
            $p['attributes'] = $attrs->fetchAll();

            $vars = $pdo->prepare('SELECT * FROM product_variants WHERE product_id = ? ORDER BY variant_group ASC, sort_order ASC, id ASC');
            $vars->execute([$pid]);
            $p['variants'] = array_map(static function (array $v): array {
                $v['id'] = (int)$v['id'];
                $v['is_available'] = (bool)$v['is_available'];
                $v['price_override'] = $v['price_override'] !== null ? (float)$v['price_override'] : null;
                return $v;
            }, $vars->fetchAll());

            $colIds = $pdo->prepare('SELECT collection_id FROM collection_products WHERE product_id = ?');
            $colIds->execute([$pid]);
            $p['collection_ids'] = array_map('intval', $colIds->fetchAll(PDO::FETCH_COLUMN));

            sendJson(['ok' => true, 'product' => $p]);
        }
        if ($method === 'PUT') {
            $body = readJsonBody();
            saveProductRecord($pdo, $pid, $body);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'product_updated', 'product', (string)$pid, 'Updated product: ' . (string)($body['name'] ?? "#{$pid}"));
            sendJson(['ok' => true, 'id' => $pid]);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('SELECT name FROM products WHERE id = ? LIMIT 1');
            $stmt->execute([$pid]);
            $name = (string)($stmt->fetchColumn() ?: "#{$pid}");
            $pdo->prepare('DELETE FROM products WHERE id = ?')->execute([$pid]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'product_deleted', 'product', (string)$pid, "Deleted product '{$name}'");
            sendJson(['ok' => true]);
        }
        return true;
    }

    // ------------------------------------------------------------------
    // C. Categories CRUD + Safe Delete w/ Reassignment
    // ------------------------------------------------------------------
    if ($route === '/admin/categories') {
        requirePermission($admin, 'categories');
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count FROM categories c ORDER BY c.sort_order ASC, c.name ASC')->fetchAll();
            $items = array_map(static function (array $r): array {
                $r['id'] = (int)$r['id'];
                $r['parent_id'] = $r['parent_id'] !== null ? (int)$r['parent_id'] : null;
                $r['size_chart_id'] = $r['size_chart_id'] !== null ? (int)$r['size_chart_id'] : null;
                $r['is_active'] = (bool)$r['is_active'];
                $r['is_featured'] = (bool)($r['is_featured'] ?? true);
                $r['sort_order'] = (int)$r['sort_order'];
                $r['product_count'] = (int)$r['product_count'];
                return $r;
            }, $rows);
            sendJson(['ok' => true, 'categories' => $items]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 120);
            if (!$name) sendError('Category name is required.', 400);
            $slug = uniqueSlug($pdo, 'categories', (string)($body['slug'] ?? $name));
            $stmt = $pdo->prepare('
                INSERT INTO categories (parent_id, name, slug, description, image_url, size_chart_id, sort_order, is_featured, is_active, seo_title, seo_description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                !empty($body['parent_id']) ? (int)$body['parent_id'] : null,
                $name, $slug,
                cleanString($body['description'] ?? null, 1000),
                cleanUrl($body['image_url'] ?? null, true),
                !empty($body['size_chart_id']) ? (int)$body['size_chart_id'] : null,
                (int)($body['sort_order'] ?? 0),
                array_key_exists('is_featured', $body) ? (!empty($body['is_featured']) ? 1 : 0) : 1,
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
                cleanString($body['seo_title'] ?? null, 200),
                cleanString($body['seo_description'] ?? null, 320),
            ]);
            invalidateCmsCache();
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'category_created', 'category', (string)$newId, "Created category '{$name}'");
            sendJson(['ok' => true, 'id' => $newId, 'slug' => $slug], 201);
        }
        return true;
    }

    if (preg_match('#^/admin/categories/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'categories');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 120);
            if (!$name) sendError('Category name is required.', 400);
            $slug = uniqueSlug($pdo, 'categories', (string)($body['slug'] ?? $name), $id);
            $parentId = !empty($body['parent_id']) && (int)$body['parent_id'] !== $id ? (int)$body['parent_id'] : null;

            $pdo->prepare('
                UPDATE categories
                SET parent_id = ?, name = ?, slug = ?, description = ?, image_url = ?, size_chart_id = ?,
                    sort_order = ?, is_featured = ?, is_active = ?, seo_title = ?, seo_description = ?
                WHERE id = ?
            ')->execute([
                $parentId, $name, $slug,
                cleanString($body['description'] ?? null, 1000),
                cleanUrl($body['image_url'] ?? null, true),
                !empty($body['size_chart_id']) ? (int)$body['size_chart_id'] : null,
                (int)($body['sort_order'] ?? 0),
                !empty($body['is_featured']) ? 1 : 0,
                !empty($body['is_active']) ? 1 : 0,
                cleanString($body['seo_title'] ?? null, 200),
                cleanString($body['seo_description'] ?? null, 320),
                $id,
            ]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'category_updated', 'category', (string)$id, "Updated category '{$name}'");
            sendJson(['ok' => true, 'slug' => $slug]);
        }
        if ($method === 'DELETE') {
            $cntStmt = $pdo->prepare('SELECT COUNT(*) FROM products WHERE category_id = ?');
            $cntStmt->execute([$id]);
            $prodCount = (int)$cntStmt->fetchColumn();
            $reassignTo = isset($_GET['reassign_to']) ? (int)$_GET['reassign_to'] : 0;

            if ($prodCount > 0 && $reassignTo <= 0) {
                sendError("This category contains {$prodCount} products. Please select a category to reassign them before deleting.", 409, [
                    'requires_reassignment' => true,
                    'product_count' => $prodCount,
                ]);
            }

            $pdo->beginTransaction();
            try {
                if ($prodCount > 0) {
                    if ($reassignTo === $id) {
                        $pdo->rollBack();
                        sendError('Cannot reassign products to the same category.', 400);
                    }
                    $chk = $pdo->prepare('SELECT id FROM categories WHERE id = ? LIMIT 1');
                    $chk->execute([$reassignTo]);
                    if (!$chk->fetch()) {
                        $pdo->rollBack();
                        sendError('Target reassignment category does not exist.', 400);
                    }
                    $pdo->prepare('UPDATE products SET category_id = ? WHERE category_id = ?')->execute([$reassignTo, $id]);
                }
                $pdo->prepare('UPDATE categories SET parent_id = NULL WHERE parent_id = ?')->execute([$id]);
                $pdo->prepare('DELETE FROM categories WHERE id = ?')->execute([$id]);
                $pdo->commit();
                invalidateCmsCache();
                logActivity($pdo, $admin, 'category_deleted', 'category', (string)$id, "Deleted category #{$id}" . ($prodCount > 0 ? " (reassigned {$prodCount} products to #{$reassignTo})" : ''));
                sendJson(['ok' => true]);
            } catch (Throwable $e) {
                if ($pdo->inTransaction()) $pdo->rollBack();
                throw $e;
            }
        }
        return true;
    }

    // ------------------------------------------------------------------
    // D. Brands CRUD
    // ------------------------------------------------------------------
    if ($route === '/admin/brands') {
        requirePermission($admin, 'brands');
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT b.*, (SELECT COUNT(*) FROM products p WHERE p.brand_id = b.id) AS product_count FROM brands b ORDER BY b.sort_order ASC, b.name ASC')->fetchAll();
            $items = array_map(static function (array $r): array {
                $r['id'] = (int)$r['id'];
                $r['size_chart_id'] = $r['size_chart_id'] !== null ? (int)$r['size_chart_id'] : null;
                $r['is_featured'] = (bool)$r['is_featured'];
                $r['is_active'] = (bool)$r['is_active'];
                $r['sort_order'] = (int)$r['sort_order'];
                $r['product_count'] = (int)$r['product_count'];
                return $r;
            }, $rows);
            sendJson(['ok' => true, 'brands' => $items]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 120);
            if (!$name) sendError('Brand name is required.', 400);
            $slug = uniqueSlug($pdo, 'brands', (string)($body['slug'] ?? $name));
            $stmt = $pdo->prepare('
                INSERT INTO brands (name, slug, logo_url, cover_image_url, description, country, website_url, size_chart_id, is_featured, sort_order, is_active, seo_title, seo_description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                $name, $slug,
                cleanUrl($body['logo_url'] ?? null, true),
                cleanUrl($body['cover_image_url'] ?? null, true),
                cleanString($body['description'] ?? null, 1000),
                cleanString($body['country'] ?? null, 80),
                cleanUrl($body['website_url'] ?? null, false),
                !empty($body['size_chart_id']) ? (int)$body['size_chart_id'] : null,
                array_key_exists('is_featured', $body) ? (!empty($body['is_featured']) ? 1 : 0) : 1,
                (int)($body['sort_order'] ?? 0),
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
                cleanString($body['seo_title'] ?? null, 200),
                cleanString($body['seo_description'] ?? null, 320),
            ]);
            invalidateCmsCache();
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'brand_created', 'brand', (string)$newId, "Created brand '{$name}'");
            sendJson(['ok' => true, 'id' => $newId, 'slug' => $slug], 201);
        }
        return true;
    }

    if (preg_match('#^/admin/brands/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'brands');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 120);
            if (!$name) sendError('Brand name is required.', 400);
            $slug = uniqueSlug($pdo, 'brands', (string)($body['slug'] ?? $name), $id);
            $pdo->prepare('
                UPDATE brands
                SET name = ?, slug = ?, logo_url = ?, cover_image_url = ?, description = ?, country = ?, website_url = ?,
                    size_chart_id = ?, is_featured = ?, sort_order = ?, is_active = ?, seo_title = ?, seo_description = ?
                WHERE id = ?
            ')->execute([
                $name, $slug,
                cleanUrl($body['logo_url'] ?? null, true),
                cleanUrl($body['cover_image_url'] ?? null, true),
                cleanString($body['description'] ?? null, 1000),
                cleanString($body['country'] ?? null, 80),
                cleanUrl($body['website_url'] ?? null, false),
                !empty($body['size_chart_id']) ? (int)$body['size_chart_id'] : null,
                !empty($body['is_featured']) ? 1 : 0,
                (int)($body['sort_order'] ?? 0),
                !empty($body['is_active']) ? 1 : 0,
                cleanString($body['seo_title'] ?? null, 200),
                cleanString($body['seo_description'] ?? null, 320),
                $id,
            ]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'brand_updated', 'brand', (string)$id, "Updated brand '{$name}'");
            sendJson(['ok' => true, 'slug' => $slug]);
        }
        if ($method === 'DELETE') {
            $pdo->prepare('DELETE FROM brands WHERE id = ?')->execute([$id]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'brand_deleted', 'brand', (string)$id, "Deleted brand #{$id}");
            sendJson(['ok' => true]);
        }
        return true;
    }

    // ------------------------------------------------------------------
    // E. Clubs & National Teams CRUD
    // ------------------------------------------------------------------
    if ($route === '/admin/clubs') {
        requirePermission($admin, 'clubs');
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT cl.*, (SELECT COUNT(*) FROM products p WHERE p.club_id = cl.id) AS product_count FROM clubs cl ORDER BY cl.entity_type ASC, cl.sort_order ASC, cl.name ASC')->fetchAll();
            $items = array_map(static function (array $r): array {
                $r['id'] = (int)$r['id'];
                $r['is_featured'] = (bool)$r['is_featured'];
                $r['is_active'] = (bool)$r['is_active'];
                $r['sort_order'] = (int)$r['sort_order'];
                $r['product_count'] = (int)$r['product_count'];
                return $r;
            }, $rows);
            sendJson(['ok' => true, 'clubs' => $items]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 140);
            if (!$name) sendError('Club name is required.', 400);
            $slug = uniqueSlug($pdo, 'clubs', (string)($body['slug'] ?? $name));
            $entityType = ($body['entity_type'] ?? 'club') === 'national_team' ? 'national_team' : 'club';
            $stmt = $pdo->prepare('
                INSERT INTO clubs (name, short_name, slug, entity_type, league, country, logo_url, cover_image_url, description, is_featured, sort_order, is_active, seo_title, seo_description)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                $name, cleanString($body['short_name'] ?? $name, 60), $slug, $entityType,
                cleanString($body['league'] ?? null, 120),
                cleanString($body['country'] ?? null, 80),
                cleanUrl($body['logo_url'] ?? null, true),
                cleanUrl($body['cover_image_url'] ?? null, true),
                cleanString($body['description'] ?? null, 1000),
                array_key_exists('is_featured', $body) ? (!empty($body['is_featured']) ? 1 : 0) : 1,
                (int)($body['sort_order'] ?? 0),
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
                cleanString($body['seo_title'] ?? null, 200),
                cleanString($body['seo_description'] ?? null, 320),
            ]);
            invalidateCmsCache();
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'club_created', 'club', (string)$newId, "Created {$entityType} '{$name}'");
            sendJson(['ok' => true, 'id' => $newId, 'slug' => $slug], 201);
        }
        return true;
    }

    if (preg_match('#^/admin/clubs/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'clubs');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 140);
            if (!$name) sendError('Club name is required.', 400);
            $slug = uniqueSlug($pdo, 'clubs', (string)($body['slug'] ?? $name), $id);
            $entityType = ($body['entity_type'] ?? 'club') === 'national_team' ? 'national_team' : 'club';
            $pdo->prepare('
                UPDATE clubs
                SET name = ?, short_name = ?, slug = ?, entity_type = ?, league = ?, country = ?, logo_url = ?, cover_image_url = ?,
                    description = ?, is_featured = ?, sort_order = ?, is_active = ?, seo_title = ?, seo_description = ?
                WHERE id = ?
            ')->execute([
                $name, cleanString($body['short_name'] ?? $name, 60), $slug, $entityType,
                cleanString($body['league'] ?? null, 120),
                cleanString($body['country'] ?? null, 80),
                cleanUrl($body['logo_url'] ?? null, true),
                cleanUrl($body['cover_image_url'] ?? null, true),
                cleanString($body['description'] ?? null, 1000),
                !empty($body['is_featured']) ? 1 : 0,
                (int)($body['sort_order'] ?? 0),
                !empty($body['is_active']) ? 1 : 0,
                cleanString($body['seo_title'] ?? null, 200),
                cleanString($body['seo_description'] ?? null, 320),
                $id,
            ]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'club_updated', 'club', (string)$id, "Updated {$entityType} '{$name}'");
            sendJson(['ok' => true, 'slug' => $slug]);
        }
        if ($method === 'DELETE') {
            $pdo->prepare('DELETE FROM clubs WHERE id = ?')->execute([$id]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'club_deleted', 'club', (string)$id, "Deleted club #{$id}");
            sendJson(['ok' => true]);
        }
        return true;
    }

    // ------------------------------------------------------------------
    // F. Collections CRUD + Manual Product Assignments
    // ------------------------------------------------------------------
    if ($route === '/admin/collections') {
        requirePermission($admin, 'collections');
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT * FROM collections ORDER BY sort_order ASC, name ASC')->fetchAll();
            $items = array_map(static function (array $col) use ($pdo): array {
                $col['id'] = (int)$col['id'];
                $col['is_featured'] = (bool)$col['is_featured'];
                $col['is_active'] = (bool)$col['is_active'];
                $col['sort_order'] = (int)$col['sort_order'];
                $col['product_count'] = getCollectionProductCount($pdo, $col);
                $cp = $pdo->prepare('SELECT product_id FROM collection_products WHERE collection_id = ? ORDER BY sort_order ASC');
                $cp->execute([$col['id']]);
                $col['product_ids'] = array_map('intval', $cp->fetchAll(PDO::FETCH_COLUMN));
                return $col;
            }, $rows);
            sendJson(['ok' => true, 'collections' => $items]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 140);
            if (!$name) sendError('Collection name is required.', 400);
            $slug = uniqueSlug($pdo, 'collections', (string)($body['slug'] ?? $name));
            $ft = in_array($body['filter_type'] ?? 'manual', ['manual', 'product_type', 'entity_type', 'category'], true) ? $body['filter_type'] : 'manual';
            $stmt = $pdo->prepare('
                INSERT INTO collections (name, slug, subtitle, description, image_url, filter_type, filter_value, is_featured, sort_order, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                $name, $slug,
                cleanString($body['subtitle'] ?? null, 200),
                cleanString($body['description'] ?? null, 1000),
                cleanUrl($body['image_url'] ?? null, true),
                $ft, cleanString($body['filter_value'] ?? null, 120),
                array_key_exists('is_featured', $body) ? (!empty($body['is_featured']) ? 1 : 0) : 1,
                (int)($body['sort_order'] ?? 0),
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            ]);
            $newId = (int)$pdo->lastInsertId();
            if ($ft === 'manual' && !empty($body['product_ids']) && is_array($body['product_ids'])) {
                $ins = $pdo->prepare('INSERT IGNORE INTO collection_products (collection_id, product_id, sort_order) VALUES (?, ?, ?)');
                foreach (array_values($body['product_ids']) as $idx => $pid) {
                    $ins->execute([$newId, (int)$pid, $idx + 1]);
                }
            }
            invalidateCmsCache();
            logActivity($pdo, $admin, 'collection_created', 'collection', (string)$newId, "Created collection '{$name}'");
            sendJson(['ok' => true, 'id' => $newId, 'slug' => $slug], 201);
        }
        return true;
    }

    if (preg_match('#^/admin/collections/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'collections');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 140);
            if (!$name) sendError('Collection name is required.', 400);
            $slug = uniqueSlug($pdo, 'collections', (string)($body['slug'] ?? $name), $id);
            $ft = in_array($body['filter_type'] ?? 'manual', ['manual', 'product_type', 'entity_type', 'category'], true) ? $body['filter_type'] : 'manual';
            $pdo->prepare('
                UPDATE collections SET name = ?, slug = ?, subtitle = ?, description = ?, image_url = ?, filter_type = ?, filter_value = ?, is_featured = ?, sort_order = ?, is_active = ? WHERE id = ?
            ')->execute([
                $name, $slug,
                cleanString($body['subtitle'] ?? null, 200),
                cleanString($body['description'] ?? null, 1000),
                cleanUrl($body['image_url'] ?? null, true),
                $ft, cleanString($body['filter_value'] ?? null, 120),
                !empty($body['is_featured']) ? 1 : 0,
                (int)($body['sort_order'] ?? 0),
                !empty($body['is_active']) ? 1 : 0,
                $id,
            ]);
            if (array_key_exists('product_ids', $body) && is_array($body['product_ids'])) {
                $pdo->prepare('DELETE FROM collection_products WHERE collection_id = ?')->execute([$id]);
                $ins = $pdo->prepare('INSERT IGNORE INTO collection_products (collection_id, product_id, sort_order) VALUES (?, ?, ?)');
                foreach (array_values($body['product_ids']) as $idx => $pid) {
                    $ins->execute([$id, (int)$pid, $idx + 1]);
                }
            }
            invalidateCmsCache();
            logActivity($pdo, $admin, 'collection_updated', 'collection', (string)$id, "Updated collection '{$name}'");
            sendJson(['ok' => true, 'slug' => $slug]);
        }
        if ($method === 'DELETE') {
            $pdo->prepare('DELETE FROM collections WHERE id = ?')->execute([$id]);
            invalidateCmsCache();
            logActivity($pdo, $admin, 'collection_deleted', 'collection', (string)$id, "Deleted collection #{$id}");
            sendJson(['ok' => true]);
        }
        return true;
    }

    // ------------------------------------------------------------------
    // G. Master Size Charts CRUD
    // ------------------------------------------------------------------
    if ($route === '/admin/size-charts') {
        requirePermission($admin, 'size_charts');
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT * FROM size_charts ORDER BY is_default DESC, id ASC')->fetchAll();
            $charts = array_map(static fn(array $sc): array => [
                'id' => (int)$sc['id'],
                'name' => $sc['name'],
                'slug' => $sc['slug'],
                'unit' => $sc['unit'] ?: 'cm',
                'columns' => json_decode((string)$sc['columns_json'], true) ?: [],
                'rows' => json_decode((string)$sc['rows_json'], true) ?: [],
                'notes' => $sc['notes'],
                'is_default' => (bool)$sc['is_default'],
                'is_active' => (bool)$sc['is_active'],
                'updated_at' => $sc['updated_at'],
            ], $rows);
            sendJson(['ok' => true, 'size_charts' => $charts]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 140);
            if (!$name) sendError('Size chart name is required.', 400);
            $slug = uniqueSlug($pdo, 'size_charts', (string)($body['slug'] ?? $name));
            $columns = is_array($body['columns'] ?? null) ? array_values(array_filter(array_map('trim', $body['columns']))) : [];
            $rows = is_array($body['rows'] ?? null) ? array_values($body['rows']) : [];
            $isDefault = !empty($body['is_default']) ? 1 : 0;

            if ($isDefault) {
                $pdo->exec('UPDATE size_charts SET is_default = 0');
            }
            $stmt = $pdo->prepare('
                INSERT INTO size_charts (name, slug, unit, columns_json, rows_json, notes, is_default, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute([
                $name, $slug,
                in_array($body['unit'] ?? 'cm', ['cm', 'in'], true) ? $body['unit'] : 'cm',
                json_encode($columns, JSON_UNESCAPED_UNICODE),
                json_encode($rows, JSON_UNESCAPED_UNICODE),
                cleanString($body['notes'] ?? null, 1000),
                $isDefault,
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            ]);
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'size_chart_created', 'size_chart', (string)$newId, "Created size chart '{$name}'");
            sendJson(['ok' => true, 'id' => $newId, 'slug' => $slug], 201);
        }
        return true;
    }

    if (preg_match('#^/admin/size-charts/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'size_charts');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $name = cleanString($body['name'] ?? null, 140);
            if (!$name) sendError('Size chart name is required.', 400);
            $slug = uniqueSlug($pdo, 'size_charts', (string)($body['slug'] ?? $name), $id);
            $columns = is_array($body['columns'] ?? null) ? array_values(array_filter(array_map('trim', $body['columns']))) : [];
            $rows = is_array($body['rows'] ?? null) ? array_values($body['rows']) : [];
            $isDefault = !empty($body['is_default']) ? 1 : 0;
            if ($isDefault) {
                $pdo->prepare('UPDATE size_charts SET is_default = 0 WHERE id <> ?')->execute([$id]);
            }
            $pdo->prepare('
                UPDATE size_charts SET name = ?, slug = ?, unit = ?, columns_json = ?, rows_json = ?, notes = ?, is_default = ?, is_active = ? WHERE id = ?
            ')->execute([
                $name, $slug,
                in_array($body['unit'] ?? 'cm', ['cm', 'in'], true) ? $body['unit'] : 'cm',
                json_encode($columns, JSON_UNESCAPED_UNICODE),
                json_encode($rows, JSON_UNESCAPED_UNICODE),
                cleanString($body['notes'] ?? null, 1000),
                $isDefault,
                !empty($body['is_active']) ? 1 : 0,
                $id,
            ]);
            logActivity($pdo, $admin, 'size_chart_updated', 'size_chart', (string)$id, "Updated size chart '{$name}'");
            sendJson(['ok' => true, 'slug' => $slug]);
        }
        if ($method === 'DELETE') {
            $pdo->prepare('UPDATE products SET size_chart_id = NULL WHERE size_chart_id = ?')->execute([$id]);
            $pdo->prepare('UPDATE brands SET size_chart_id = NULL WHERE size_chart_id = ?')->execute([$id]);
            $pdo->prepare('UPDATE categories SET size_chart_id = NULL WHERE size_chart_id = ?')->execute([$id]);
            $pdo->prepare('DELETE FROM size_charts WHERE id = ?')->execute([$id]);
            logActivity($pdo, $admin, 'size_chart_deleted', 'size_chart', (string)$id, "Deleted size chart #{$id}");
            sendJson(['ok' => true]);
        }
        return true;
    }

    // ------------------------------------------------------------------
    // H. Centralized Media Library
    // ------------------------------------------------------------------
    if ($route === '/admin/media/upload' && $method === 'POST') {
        requirePermission($admin, 'media');
        if (empty($_FILES['files']) && empty($_FILES['file'])) {
            sendError('No image file provided.', 400);
        }

        $files = [];
        if (!empty($_FILES['files']) && is_array($_FILES['files']['name'])) {
            $count = count($_FILES['files']['name']);
            for ($i = 0; $i < $count; $i++) {
                $files[] = [
                    'name' => $_FILES['files']['name'][$i],
                    'type' => $_FILES['files']['type'][$i],
                    'tmp_name' => $_FILES['files']['tmp_name'][$i],
                    'error' => $_FILES['files']['error'][$i],
                    'size' => $_FILES['files']['size'][$i],
                ];
            }
        } elseif (!empty($_FILES['file'])) {
            $files[] = $_FILES['file'];
        }

        $uploaded = [];
        $errors = [];
        foreach ($files as $f) {
            try {
                $meta = handleImageUpload($f);
                $assetKey = 'upload:' . $meta['file_name'];
                $stmt = $pdo->prepare('
                    INSERT INTO media_assets (asset_key, file_name, file_path, url, mime_type, file_size, width, height, alt_text, source_platform, attribution, permission_status, is_external)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, "Uploaded", "Admin Upload", "authorized", 0)
                ');
                $stmt->execute([
                    $assetKey, $meta['file_name'], $meta['file_path'], $meta['url'],
                    $meta['mime_type'], $meta['file_size'], $meta['width'], $meta['height'], $meta['alt_text'],
                ]);
                $meta['id'] = (int)$pdo->lastInsertId();
                $uploaded[] = $meta;
            } catch (Throwable $e) {
                $errors[] = ($f['name'] ?? 'file') . ': ' . $e->getMessage();
            }
        }

        if (empty($uploaded) && !empty($errors)) {
            sendError(implode('; ', $errors), 400);
        }
        logActivity($pdo, $admin, 'media_uploaded', 'media', null, 'Uploaded ' . count($uploaded) . ' image(s)');
        sendJson(['ok' => true, 'assets' => $uploaded, 'errors' => $errors], 201);
    }

    if ($route === '/admin/media/external' && $method === 'POST') {
        requirePermission($admin, 'media');
        $body = readJsonBody();
        $url = cleanUrl($body['url'] ?? null, true);
        if (!$url) sendError('Valid image URL is required.', 400);
        $fileName = cleanString($body['file_name'] ?? null, 255) ?: basename((string)(parse_url($url, PHP_URL_PATH) ?: 'external-image'));
        $assetKey = 'ext:' . hash('sha256', $url);
        $chk = $pdo->prepare('SELECT * FROM media_assets WHERE asset_key = ? LIMIT 1');
        $chk->execute([$assetKey]);
        $existing = $chk->fetch();
        if ($existing) {
            sendJson(['ok' => true, 'asset' => $existing, 'duplicate' => true]);
        }

        $permStatuses = ['official', 'licensed', 'creative_commons', 'authorized', 'pending', 'unverified'];
        $perm = in_array($body['permission_status'] ?? 'authorized', $permStatuses, true) ? $body['permission_status'] : 'authorized';

        $stmt = $pdo->prepare('
            INSERT INTO media_assets (asset_key, file_name, file_path, url, mime_type, alt_text, source_url, source_platform, attribution, permission_status, is_external)
            VALUES (?, ?, NULL, ?, "image/*", ?, ?, ?, ?, ?, 1)
        ');
        $stmt->execute([
            $assetKey, $fileName, $url,
            cleanString($body['alt_text'] ?? $fileName, 255),
            cleanUrl($body['source_url'] ?? null, false),
            cleanString($body['source_platform'] ?? null, 80),
            cleanString($body['attribution'] ?? null, 200),
            $perm,
        ]);
        $newId = (int)$pdo->lastInsertId();
        logActivity($pdo, $admin, 'media_added', 'media', (string)$newId, "Added external media '{$fileName}'");
        $stmt = $pdo->prepare('SELECT * FROM media_assets WHERE id = ?');
        $stmt->execute([$newId]);
        sendJson(['ok' => true, 'asset' => $stmt->fetch()], 201);
    }

    if ($route === '/admin/media' && $method === 'GET') {
        requirePermission($admin, 'media');
        $where = ['1 = 1'];
        $params = [];
        if (!empty($_GET['q'])) {
            $like = '%' . trim((string)$_GET['q']) . '%';
            $where[] = '(file_name LIKE ? OR alt_text LIKE ? OR attribution LIKE ? OR url LIKE ?)';
            array_push($params, $like, $like, $like, $like);
        }
        if (isset($_GET['external']) && $_GET['external'] !== '') {
            $where[] = 'is_external = ?';
            $params[] = $_GET['external'] === '1' ? 1 : 0;
        }
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(80, max(12, (int)($_GET['limit'] ?? 36)));
        $offset = ($page - 1) * $limit;
        $whereSql = implode(' AND ', $where);

        $cnt = $pdo->prepare("SELECT COUNT(*) FROM media_assets WHERE {$whereSql}");
        $cnt->execute($params);
        $total = (int)$cnt->fetchColumn();

        $stmt = $pdo->prepare("SELECT * FROM media_assets WHERE {$whereSql} ORDER BY created_at DESC, id DESC LIMIT {$limit} OFFSET {$offset}");
        $stmt->execute($params);
        $assets = array_map(static function (array $a): array {
            $a['id'] = (int)$a['id'];
            $a['file_size'] = (int)$a['file_size'];
            $a['is_external'] = (bool)$a['is_external'];
            return $a;
        }, $stmt->fetchAll());

        sendJson([
            'ok' => true,
            'assets' => $assets,
            'pagination' => ['page' => $page, 'limit' => $limit, 'total' => $total, 'total_pages' => $total > 0 ? (int)ceil($total / $limit) : 0],
        ]);
    }

    if (preg_match('#^/admin/media/(\d+)/usage$#', $route, $m) && $method === 'GET') {
        requirePermission($admin, 'media');
        $id = (int)$m[1];
        $stmt = $pdo->prepare('SELECT url FROM media_assets WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $url = $stmt->fetchColumn();
        if (!$url) sendError('Media asset not found.', 404);
        sendJson(['ok' => true, 'usages' => findMediaUsage($pdo, (string)$url)]);
    }

    if (preg_match('#^/admin/media/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'media');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $permStatuses = ['official', 'licensed', 'creative_commons', 'authorized', 'pending', 'unverified'];
            $perm = in_array($body['permission_status'] ?? 'authorized', $permStatuses, true) ? $body['permission_status'] : 'authorized';
            $pdo->prepare('
                UPDATE media_assets SET file_name = ?, alt_text = ?, source_url = ?, source_platform = ?, attribution = ?, permission_status = ? WHERE id = ?
            ')->execute([
                cleanString($body['file_name'] ?? 'image', 255) ?: 'image',
                cleanString($body['alt_text'] ?? null, 255),
                cleanUrl($body['source_url'] ?? null, false),
                cleanString($body['source_platform'] ?? null, 80),
                cleanString($body['attribution'] ?? null, 200),
                $perm, $id,
            ]);
            logActivity($pdo, $admin, 'media_updated', 'media', (string)$id, "Updated media #{$id}");
            sendJson(['ok' => true]);
        }
        if ($method === 'DELETE') {
            $stmt = $pdo->prepare('SELECT * FROM media_assets WHERE id = ? LIMIT 1');
            $stmt->execute([$id]);
            $asset = $stmt->fetch();
            if (!$asset) sendError('Media asset not found.', 404);

            $usages = findMediaUsage($pdo, (string)$asset['url']);
            $force = ($_GET['force'] ?? '') === '1';
            if (!empty($usages) && !$force) {
                sendError('This media file is still in use. Review usages before force deleting.', 409, ['usages' => $usages, 'in_use' => true]);
            }

            if (!$asset['is_external'] && $asset['file_path'] && str_starts_with((string)$asset['file_path'], '/uploads/')) {
                $fullPath = dirname(__DIR__, 2) . $asset['file_path'];
                if (is_file($fullPath)) @unlink($fullPath);
            }
            $pdo->prepare('DELETE FROM media_assets WHERE id = ?')->execute([$id]);
            logActivity($pdo, $admin, 'media_deleted', 'media', (string)$id, "Deleted media '{$asset['file_name']}'");
            sendJson(['ok' => true]);
        }
        return true;
    }

    // ------------------------------------------------------------------
    // I. Master Data Options CRUD (Kit Types, Seasons, Statuses, etc.)
    // ------------------------------------------------------------------
    $masterGroups = [
        'product_type', 'season', 'stock_status', 'condition_status',
        'authenticity_status', 'currency', 'attribute_key', 'size_preset',
    ];

    if ($route === '/admin/masters') {
        requirePermission($admin, 'products');
        if ($method === 'GET') {
            $group = isset($_GET['group']) ? trim((string)$_GET['group']) : '';
            $onlyActive = ($_GET['active'] ?? '') === '1';
            $where = ['1 = 1'];
            $params = [];
            if ($group !== '' && in_array($group, $masterGroups, true)) {
                $where[] = 'group_key = ?';
                $params[] = $group;
            }
            if ($onlyActive) {
                $where[] = 'is_active = 1';
            }
            $stmt = $pdo->prepare('SELECT * FROM master_options WHERE ' . implode(' AND ', $where) . ' ORDER BY group_key ASC, sort_order ASC, label ASC');
            $stmt->execute($params);
            $options = array_map(static function (array $r): array {
                $r['id'] = (int)$r['id'];
                $r['sort_order'] = (int)$r['sort_order'];
                $r['is_active'] = (bool)$r['is_active'];
                return $r;
            }, $stmt->fetchAll());

            $grouped = [];
            foreach ($masterGroups as $g) {
                $grouped[$g] = [];
            }
            foreach ($options as $opt) {
                $grouped[$opt['group_key']][] = $opt;
            }

            sendJson(['ok' => true, 'options' => $options, 'grouped' => $grouped]);
        }
        if ($method === 'POST') {
            $body = readJsonBody();
            $groupKey = trim((string)($body['group_key'] ?? ''));
            $label = cleanString($body['label'] ?? null, 140);
            $value = cleanString($body['value'] ?? $label, 255);
            if (!in_array($groupKey, $masterGroups, true)) sendError('Invalid master group.', 400);
            if (!$label || !$value) sendError('Label and value are required.', 400);

            $chk = $pdo->prepare('SELECT id FROM master_options WHERE group_key = ? AND value = ? LIMIT 1');
            $chk->execute([$groupKey, $value]);
            if ($chk->fetch()) sendError('That option value already exists in this master group.', 409);

            $maxSort = (int)$pdo->query("SELECT COALESCE(MAX(sort_order), 0) FROM master_options WHERE group_key = " . $pdo->quote($groupKey))->fetchColumn();
            $stmt = $pdo->prepare('INSERT INTO master_options (group_key, label, value, sort_order, is_active) VALUES (?, ?, ?, ?, ?)');
            $stmt->execute([
                $groupKey, $label, $value,
                isset($body['sort_order']) ? (int)$body['sort_order'] : ($maxSort + 1),
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
            ]);
            $newId = (int)$pdo->lastInsertId();
            logActivity($pdo, $admin, 'master_created', 'master_option', (string)$newId, "Added {$groupKey} option '{$label}'");
            sendJson([
                'ok' => true,
                'option' => [
                    'id' => $newId,
                    'group_key' => $groupKey,
                    'label' => $label,
                    'value' => $value,
                    'sort_order' => isset($body['sort_order']) ? (int)$body['sort_order'] : ($maxSort + 1),
                    'is_active' => true,
                ],
            ], 201);
        }
        return true;
    }

    if (preg_match('#^/admin/masters/(\d+)$#', $route, $m)) {
        requirePermission($admin, 'products');
        $id = (int)$m[1];
        if ($method === 'PUT') {
            $body = readJsonBody();
            $label = cleanString($body['label'] ?? null, 140);
            $value = cleanString($body['value'] ?? $label, 255);
            if (!$label || !$value) sendError('Label and value are required.', 400);
            $pdo->prepare('UPDATE master_options SET label = ?, value = ?, sort_order = ?, is_active = ? WHERE id = ?')->execute([
                $label, $value,
                (int)($body['sort_order'] ?? 0),
                array_key_exists('is_active', $body) ? (!empty($body['is_active']) ? 1 : 0) : 1,
                $id,
            ]);
            logActivity($pdo, $admin, 'master_updated', 'master_option', (string)$id, "Updated master option #{$id} ({$label})");
            sendJson(['ok' => true]);
        }
        if ($method === 'DELETE') {
            $pdo->prepare('DELETE FROM master_options WHERE id = ?')->execute([$id]);
            logActivity($pdo, $admin, 'master_deleted', 'master_option', (string)$id, "Deleted master option #{$id}");
            sendJson(['ok' => true]);
        }
        return true;
    }

    return false;
}

function saveProductRecord(PDO $pdo, ?int $id, array $body): int
{
    $name = cleanString($body['name'] ?? null, 200);
    $categoryId = (int)($body['category_id'] ?? 0);
    if (!$name) sendError('Product name is required.', 400);
    if ($categoryId <= 0) sendError('Please select a category.', 400);

    $slug = uniqueSlug($pdo, 'products', (string)($body['slug'] ?? $name), $id);
    $status = in_array($body['status'] ?? 'published', ['published', 'draft', 'archived'], true) ? $body['status'] : 'published';
    $isPublished = $status === 'published' ? 1 : 0;
    $price = isset($body['price']) && $body['price'] !== '' && $body['price'] !== null && is_numeric($body['price'])
        ? (float)$body['price']
        : null;

    $pdo->beginTransaction();
    try {
        $fields = [
            $categoryId,
            !empty($body['brand_id']) ? (int)$body['brand_id'] : null,
            !empty($body['club_id']) ? (int)$body['club_id'] : null,
            !empty($body['size_chart_id']) ? (int)$body['size_chart_id'] : null,
            $name, $slug,
            cleanString($body['sku'] ?? null, 80),
            cleanString($body['badge'] ?? null, 60),
            cleanString($body['season'] ?? null, 40),
            cleanString($body['product_type'] ?? null, 80),
            cleanString($body['color'] ?? null, 80),
            cleanString($body['material'] ?? null, 160),
            cleanString($body['short_description'] ?? null, 400),
            cleanString($body['description'] ?? null, 5000),
            $price,
            cleanString($body['currency'] ?? 'IDR', 10) ?: 'IDR',
            cleanString($body['stock_status'] ?? null, 60),
            cleanString($body['condition_status'] ?? null, 60),
            cleanString($body['authenticity_status'] ?? null, 80),
            cleanUrl($body['external_url'] ?? null, false),
            cleanString($body['whatsapp_number'] ?? null, 40),
            cleanString($body['seo_title'] ?? null, 200),
            cleanString($body['seo_description'] ?? null, 320),
            !empty($body['is_featured']) ? 1 : 0,
            $isPublished,
            $status,
        ];

        if ($id === null) {
            $stmt = $pdo->prepare('
                INSERT INTO products (category_id, brand_id, club_id, size_chart_id, name, slug, sku, badge, season, product_type, color, material, short_description, description, price, currency, stock_status, condition_status, authenticity_status, external_url, whatsapp_number, seo_title, seo_description, is_featured, is_published, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $stmt->execute($fields);
            $id = (int)$pdo->lastInsertId();
        } else {
            $stmt = $pdo->prepare('
                UPDATE products
                SET category_id = ?, brand_id = ?, club_id = ?, size_chart_id = ?, name = ?, slug = ?, sku = ?, badge = ?, season = ?, product_type = ?, color = ?, material = ?, short_description = ?, description = ?, price = ?, currency = ?, stock_status = ?, condition_status = ?, authenticity_status = ?, external_url = ?, whatsapp_number = ?, seo_title = ?, seo_description = ?, is_featured = ?, is_published = ?, status = ?
                WHERE id = ?
            ');
            $stmt->execute(array_merge($fields, [$id]));
        }

        if (array_key_exists('images', $body) && is_array($body['images'])) {
            $pdo->prepare('DELETE FROM product_images WHERE product_id = ?')->execute([$id]);
            $permStatuses = ['official', 'licensed', 'creative_commons', 'authorized', 'pending', 'unverified'];
            $insImg = $pdo->prepare('
                INSERT INTO product_images (product_id, image_url, alt_text, source_url, source_platform, attribution, permission_status, is_primary, sort_order)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ');
            $hasPrimary = false;
            foreach (array_values($body['images']) as $idx => $img) {
                $url = cleanUrl($img['image_url'] ?? null, true);
                if (!$url) continue;
                $isPrim = !$hasPrimary && !empty($img['is_primary']);
                if ($isPrim) $hasPrimary = true;
                $perm = in_array($img['permission_status'] ?? 'authorized', $permStatuses, true) ? $img['permission_status'] : 'authorized';
                $insImg->execute([
                    $id, $url,
                    cleanString($img['alt_text'] ?? $name, 255),
                    cleanUrl($img['source_url'] ?? null, false),
                    cleanString($img['source_platform'] ?? null, 80),
                    cleanString($img['attribution'] ?? null, 200),
                    $perm, $isPrim ? 1 : 0, $idx + 1,
                ]);
            }
            if (!$hasPrimary) {
                $pdo->prepare('UPDATE product_images SET is_primary = 1 WHERE product_id = ? ORDER BY sort_order ASC, id ASC LIMIT 1')->execute([$id]);
            }
        }

        if (array_key_exists('attributes', $body) && is_array($body['attributes'])) {
            $pdo->prepare('DELETE FROM product_attributes WHERE product_id = ?')->execute([$id]);
            $insAttr = $pdo->prepare('INSERT INTO product_attributes (product_id, attribute_name, attribute_value, sort_order) VALUES (?, ?, ?, ?)');
            foreach (array_values($body['attributes']) as $idx => $attr) {
                $aName = cleanString($attr['attribute_name'] ?? null, 100);
                $aVal = cleanString($attr['attribute_value'] ?? null, 255);
                if (!$aName || !$aVal) continue;
                $insAttr->execute([$id, $aName, $aVal, $idx + 1]);
            }
        }

        if (array_key_exists('variants', $body) && is_array($body['variants'])) {
            $pdo->prepare('DELETE FROM product_variants WHERE product_id = ?')->execute([$id]);
            $insVar = $pdo->prepare('INSERT INTO product_variants (product_id, variant_group, variant_label, is_available, price_override, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
            foreach (array_values($body['variants']) as $idx => $v) {
                $grp = cleanString($v['variant_group'] ?? 'Size', 60);
                $lbl = cleanString($v['variant_label'] ?? null, 80);
                if (!$grp || !$lbl) continue;
                $pOver = isset($v['price_override']) && $v['price_override'] !== '' && $v['price_override'] !== null && is_numeric($v['price_override'])
                    ? (float)$v['price_override']
                    : null;
                $insVar->execute([$id, $grp, $lbl, !empty($v['is_available']) ? 1 : 0, $pOver, $idx + 1]);
            }
        }

        if (array_key_exists('collection_ids', $body) && is_array($body['collection_ids'])) {
            $pdo->prepare('DELETE FROM collection_products WHERE product_id = ?')->execute([$id]);
            $insCol = $pdo->prepare('INSERT IGNORE INTO collection_products (collection_id, product_id, sort_order) VALUES (?, ?, 0)');
            foreach ($body['collection_ids'] as $cid) {
                if ((int)$cid > 0) $insCol->execute([(int)$cid, $id]);
            }
        }

        $pdo->commit();
        return $id;
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}
