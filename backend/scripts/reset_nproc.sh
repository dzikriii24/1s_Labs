#!/bin/bash
# =========================================================================
# Intelligent Resource Management & Zero-Overhead Thread/NPROC Watchdog
# Protects CloudLinux RLIMIT_NPROC (100 threads/LWP) without spawning
# heavy Node.js VMs when thread utilization is already elevated.
# =========================================================================

USER="u1zh8984"
THREAD_WARNING_THRESHOLD=76

# 1. Count total threads (NLWP / LWP) because Linux RLIMIT_NPROC limits threads, not just processes!
CURRENT_THREADS=$(ps -u "$USER" -L --no-headers 2>/dev/null | wc -l)

if [ "$CURRENT_THREADS" -ge "$THREAD_WARNING_THRESHOLD" ]; then
    # A. Prune dangling stdin runners, stuck sleep/tail, or cron scripts running > 2 minutes
    STALE_PIDS=$(ps -u "$USER" -o pid=,etimes=,args= 2>/dev/null | awk '
      $2 > 120 && ($0 ~ /run_content_automation_cron\.js/ || $0 ~ /run_resource_optimizer\.js/ || $0 ~ /bash -s/ || $0 ~ /node -$/ || $0 ~ /sleep / || $0 ~ /tail /) { print $1 }
    ')
    for pid in $STALE_PIDS; do
        kill -15 "$pid" 2>/dev/null
    done

    # B. Prune duplicate lsnode workers for the same application (keep the newest worker per app directory)
    DUP_LSNODE_PIDS=$(ps -u "$USER" -o pid=,etimes=,args= 2>/dev/null | grep 'lsnode:/home/u1zh8984/' | sort -k3,3 -k2,2n | awk '
      {
        app = $3;
        if (seen[app]++) {
          print $1;
        }
      }
    ')
    for pid in $DUP_LSNODE_PIDS; do
        kill -15 "$pid" 2>/dev/null
    done
fi
