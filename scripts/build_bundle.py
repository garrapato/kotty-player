"""Collect the publishable files of Kotty Player, without development files.

python3 scripts/build_bundle.py              -> dist/site/
python3 scripts/build_bundle.py --out-dir D  -> folder D (the Docker image uses /site)
"""
import argparse
from datetime import datetime
import os
from hashlib import sha256
from pathlib import Path, PurePosixPath
import re
import subprocess
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
FILES = [
    'index.html', 'kotty-player.js', 'storage-migration.js',
    'spotify.js', 'connection-panel.js', 'sort-settings.js', 'radio-settings.js', 'spotify-auth.js', 'spotify-player.js', 'spotify-library.js', 'radio.js', 'radio-player.js',
    'icons/favicon-16.png', 'icons/favicon-32.png',
    'icons/favicon-180.png', 'icons/favicon.svg',
]


def git(*args, env, default):
    """Git metadata; inside a Docker build there is no .git: BUILD_* env or a default."""
    if os.environ.get(env):
        return os.environ[env]
    try:
        return subprocess.check_output(['git', *args], cwd=ROOT, text=True, stderr=subprocess.DEVNULL).strip()
    except (OSError, subprocess.CalledProcessError):
        return default


def collect():
    entries = {name: (ROOT / name).read_bytes() for name in FILES}
    build_time = datetime.now()
    version = sha256(b''.join(entries[name] for name in sorted(entries))).hexdigest()[:12]
    for name, data in list(entries.items()):
        if name.endswith(('.html', '.js')):
            text = data.decode()
            # All module entry points and imports use the same build identity.
            for module in (item for item in FILES if item.endswith('.js')):
                pattern = r"([\"'])\./" + re.escape(module) + r"(?:\?[^\"']*)?\1"
                text = re.sub(pattern, lambda match: f"{match[1]}./{module}?v={version}{match[1]}", text)
            entries[name] = text.encode()
    # RADIO_API: radio server for this deployment, written into index.html
    # (<meta name="kotty-radio-api">). Empty: the page uses its default server.
    radio_api = os.environ.get('RADIO_API', '').strip().rstrip('/')
    if radio_api:
        assert re.fullmatch(r'https?://[^\s"<>]+', radio_api), f'RADIO_API must be an http(s) URL: {radio_api!r}'
        meta = '<meta name="kotty-radio-api" content="">'
        page = entries['index.html'].decode()
        assert page.count(meta) == 1, 'index.html needs one empty kotty-radio-api meta'
        entries['index.html'] = page.replace(meta, f'<meta name="kotty-radio-api" content="{radio_api}">').encode()
    revision = git('rev-parse', 'HEAD', env='BUILD_REVISION', default='unknown')
    branch = git('branch', '--show-current', env='BUILD_BRANCH', default='unknown')
    # Label worktree modifications when regenerating a future uncommitted build.
    dirty = git('status', '--porcelain', '--', *FILES, env='BUILD_DIRTY', default='unknown')
    entries['VERSION.txt'] = (
        f'Build: {version}\nBuilt at: {build_time.isoformat()}\n'
        f'Branch: {branch}\nBase commit: {revision}\n'
        f'Packaged files modified/untracked: {"unknown" if dirty == "unknown" else "yes" if dirty else "no"}\n'
        f'Entry: {os.environ.get("BUILD_ENTRY") or "unknown"}\n'
    ).encode()
    # Validate local HTML assets and module imports against the files written.
    for name, data in entries.items():
        if not name.endswith(('.html', '.js')):
            continue
        text = data.decode()
        refs = re.findall(r'(?:src|href)=["\']([^"\']+)', text) if name.endswith('.html') else []
        refs += re.findall(r'import\s+(?:[^;\n]*?\s+from\s+)?["\'](\.[^"\']+)["\']', text)
        for ref in refs:
            parsed = urlsplit(ref)
            if parsed.scheme or parsed.netloc or parsed.path in ('', './'):
                continue
            assert not parsed.path.startswith('/'), f'Root-relative dependency: {name}: {ref}'
            target = str(PurePosixPath(name).parent / parsed.path)
            assert target in entries, f'Missing dependency: {name}: {ref}'
    assert 'index.html' in entries
    return entries, version, build_time


def write_dir(entries, version, target):
    target = Path(target)
    for name, data in entries.items():
        path = target / name
        assert target.resolve() in path.resolve().parents
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    print(f'{target}\n{len(entries)} files; build {version}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--out-dir', default=str(ROOT / 'dist' / 'site'), help='output folder (default: dist/site)')
    args = parser.parse_args()
    entries, version, _ = collect()
    write_dir(entries, version, args.out_dir)
