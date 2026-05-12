/**
 * @file Balt System PLC language
 * @author Alexander Kozlov <asmailiks@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "bs_plc",

  rules: {
    // TODO: add the actual grammar rules
    source_file: $ => "hello"
  }
});
