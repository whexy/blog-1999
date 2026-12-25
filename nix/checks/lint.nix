# `nix flake check` -> checks.<system>.lint
# Runs ESLint (flat config) against the full source, fully offline.
args:
(import ./typecheck.nix args).overrideAttrs {
  name = "blog-1999-lint";

  buildPhase = ''
    runHook preBuild
    node_modules/.bin/eslint . --max-warnings=0
    runHook postBuild
  '';
}
