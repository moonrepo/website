#!/usr/bin/env bash

{
# The rest of this script is one group in braces. bash reads a group up to its
# closing brace before it runs any of it. Piped in from curl, a download that
# stops early is then a syntax error and nothing runs. Read line by line, bash
# would run the part that arrived and could exit 0 with Proto not installed.

# Copyright 2026 Titon Tech, LLC.

# Thanks to Deno for the original script:
# https://github.com/denoland/deno_install/blob/master/install.sh

set -eo pipefail

is_macos() {
	[[ "$OSTYPE" == "darwin"* ]]
}

check_cmd() {
	command -v "$1" > /dev/null 2>&1
	return $?
}

req_archive() {
	macos_pkg="${2:-$1}"
	linux_pkg="${3:-$1}"

	if ! check_cmd "$1"; then
		echo "$1 is required for unpacking archives and using Proto!"

		if is_macos; then
			echo "Install with \`brew install $macos_pkg\`"
		else
			echo "Install with your package manager, such as \`apt install $linux_pkg\`"
		fi

		exit 1
	fi
}

# Run setup to update shells. This replaces the script, so it never returns.
run_setup() {
	if [[ -z "$PROTO_LOG" ]]; then
		export PROTO_LOG=error
	fi

	export STARBASE_FORCE_TTY=true

	# When piped from curl, stdin is this script, so a prompt can't be answered.
	# This is a variable as setup fails if --yes is passed twice.
	if [[ "$is_legacy" == false ]]; then
		export PROTO_YES=true
	fi

	exec "$bin_path" setup "${setup_args[@]}"
}

bin="proto"
shim_bin="proto-shim"
arch=$(uname -sm)
version="latest"
ext=".tar.xz"
setup_args=()

for arg in "$@"; do
	if [[ $arg = -* ]]; then
		setup_args+=("$arg")
	else
		version="$arg"
	fi
done

# Before v0.66, setup may choose a profile that new terminals don't read when it
# doesn't prompt, so keep prompting, and download these versions like before.
if [[ $version == 0.[0-9].* || $version == 0.[1-5][0-9].* || $version == 0.6[0-5].* ]]; then
	is_legacy=true
else
	is_legacy=false
fi

if [[ "$OS" == "Windows_NT" ]]; then
	bin="proto.exe"
	shim_bin="proto-shim.exe"

	# Git Bash may not have unzip, which both ways of installing below need
	if [[ "$is_legacy" == false ]] && ! check_cmd "unzip"; then
		echo "unzip is required to install Proto from this shell!"
		echo "Install from PowerShell instead, with \`irm https://titon.dev/install/proto.ps1 | iex\`"
		exit 1
	fi
fi

if [[ -n "$PROTO_HOME" ]]; then
	home_dir="$PROTO_HOME"
elif [[ -n "$XDG_DATA_HOME" ]]; then
	home_dir="$XDG_DATA_HOME/proto"
else
	home_dir="$HOME/.proto"
fi

install_dir="$home_dir/bin"
bin_path="$install_dir/$bin"
github_token="${PROTO_GITHUB_TOKEN:-$GITHUB_TOKEN}"

# If >= v0.66, use the cargo-dist installer instead! It can't download through
# the GitHub API, so when a token is available, use the code below.
if [[ "$is_legacy" == false && -z "$github_token" ]]; then
	if [[ "$version" == "latest" ]]; then
		script_url="https://github.com/titon/proto/releases/latest/download/proto_cli-installer.sh"
	else
		script_url="https://github.com/titon/proto/releases/download/v${version}/proto_cli-installer.sh"
	fi

	if [[ "$PROTO_DEBUG" == "true" ]]; then
		export PROTO_CLI_PRINT_VERBOSE=1
	fi

	# An unmanaged install leaves PATH to setup, as cargo-dist would only add bin,
	# and not shims. Set both variables, as the installer prefers the other one.
	curl --proto '=https' --tlsv1.2 -LsSf "$script_url" |
		PROTO_CLI_UNMANAGED_INSTALL="$install_dir" PROTO_CLI_INSTALL_DIR="$install_dir" sh

	run_setup
fi

if [[ "$OS" == "Windows_NT" ]]; then
	target="proto_cli-x86_64-pc-windows-msvc"
	ext=".zip"
else
	case "$arch" in
	"Darwin x86_64") target="proto_cli-x86_64-apple-darwin" ;;
	"Darwin arm64") target="proto_cli-aarch64-apple-darwin" ;;
	"Linux aarch64") target="proto_cli-aarch64-unknown-linux" ;;
	"Linux x86_64") target="proto_cli-x86_64-unknown-linux" ;;
	*)
		echo "Unsupported system or architecture \"$arch\". Unable to install Proto!"
		exit 1
	 ;;
	esac
fi

if [[ "$arch" == "Linux"* ]]; then
	deps=$(ldd --version 2>&1 || true)

	if [[ $deps == *"musl"* ]]; then
		target="$target-musl"
	else
		target="$target-gnu"
	fi
fi

wsl=$(uname -a)
if [[ "$wsl" == *"Microsoft"* || "$wsl" == *"microsoft"* ]]; then
  is_wsl=true
else
  is_wsl=false
fi

if [[ "$version" == "latest" ]]; then
	download_url="https://github.com/titon/proto/releases/latest/download/$target$ext"
else
	download_url="https://github.com/titon/proto/releases/download/v$version/$target$ext"
fi

temp_dir="$home_dir/temp/proto/$target"
download_file="$temp_dir$ext"
shim_path="$install_dir/$shim_bin"

# Download and unpack in temp dir

if [[ ! -d "$temp_dir" ]]; then
	mkdir -p "$temp_dir"
fi

download_headers=()

# Release URLs on github.com ignore tokens, so when a token is available,
# download the asset through the API to avoid unauthenticated rate limits.
if [[ -n "$github_token" ]]; then
	if [[ "$version" == "latest" ]]; then
		release_url="https://api.github.com/repos/titon/proto/releases/latest"
	else
		release_url="https://api.github.com/repos/titon/proto/releases/tags/v$version"
	fi

	asset_url=$(
		curl --fail --silent --location \
			--header "Authorization: Bearer $github_token" \
			--header "Accept: application/vnd.github+json" \
			"$release_url" |
			tr -d ' \r\n' | tr ',{}' '\n\n\n' |
			awk -v name="\"name\":\"$target$ext\"" '
				/^"url":"https:\/\/api\.github\.com\/repos\/[^"]*\/releases\/assets\/[0-9]+"$/ { url = $0 }
				$0 == name && url != "" { print substr(url, 8, length(url) - 8); exit }
			'
	) || true

	if [[ -n "$asset_url" ]]; then
		download_url="$asset_url"
		download_headers=(
			--header "Authorization: Bearer $github_token"
			--header "Accept: application/octet-stream"
		)
	else
		echo "Unable to resolve the Proto release through the GitHub API, downloading without authentication"
	fi
fi

# curl drops the Authorization header when a redirect leaves api.github.com
curl --fail --location --progress-bar "${download_headers[@]}" --output "$download_file" "$download_url"

if [[ "$ext" == ".zip" ]]; then
	req_archive "unzip"

	unzip -j -d "$temp_dir" "$download_file"
else
	if [[ "$ext" == ".gz" ]]; then
		req_archive "gzip"
	elif [[ "$ext" == ".xz" ]]; then
		req_archive "xz" "xz" "xz-utils"
	fi

	tar xf "$download_file" --strip-components 1 -C "$temp_dir"
fi

# Move to bin dir and clean up

if [[ ! -d "$install_dir" ]]; then
	mkdir -p "$install_dir"
fi

mv "$temp_dir/$bin" "$bin_path"
chmod +x "$bin_path"

if [[ -f "$temp_dir/$shim_bin" ]]; then
	mv "$temp_dir/$shim_bin" "$shim_path"
	chmod +x "$shim_path"
fi

rm -rf "$download_file" "$temp_dir"

if [[ "$PROTO_DEBUG" == "true" ]]; then
	echo "arch=$arch"
	echo "target=$target"
	echo "download_url=$download_url"
	echo "bin_path=$bin_path"
	echo "shim_path=$shim_path"
	echo "is_wsl=$is_wsl"
	echo "deps=$deps"
	echo
fi

run_setup
}
