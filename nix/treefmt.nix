# Shared treefmt config, consumed by nix/formatter.nix (`nix fmt`) and the
# treefmt git-hook in nix/pre-commit-check.nix.
_: {
  projectRootFile = "flake.nix";

  programs.nixfmt.enable = true;

  # Ignores live in .prettierignore, options in .prettierrc.
  programs.prettier.enable = true;
}
