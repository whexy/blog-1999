// Registers Prism itself, so it must come before the grammars.
import { Code } from "react-notion-x/build/third-party/code";
// The languages our Notion pages use beyond those the renderer loads.
// Bash also covers "Shell".
import "prismjs/components/prism-bash.min.js";
import "prismjs/components/prism-c.min.js";
import "prismjs/components/prism-python.min.js";
import "prismjs/components/prism-swift.min.js";

export default Code;
