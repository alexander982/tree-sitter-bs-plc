/**
 * @file Balt System PLC language
 * @author Alexander Kozlov <asmailiks@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

export default grammar({
  name: "bs_plc",

  extras: ($) => [/\s/, $.comment],

  conflicts: ($) => [[$._signal_operand, $._word_operand]],

  rules: {
    source_file: ($) => repeat(choice($.statement, $.cycle_directive)),

    statement: ($) => choice($.operator, $.block),

    operator: ($) => choice($.signal_operator, $.word_operator),

    signal_operator: ($) => seq($._signal_operand, "=", $.signal_expression),

    word_operator: ($) => seq($._word_operand, "=", $.word_expression),

    _signal_operand: ($) =>
      choice($.symbol, $.signal, $.pulse, $.counter_input, $.timer_input),

    _word_operand: ($) => choice($.symbol, $.word, $.counter_word),

    counter: ($) => seq("C", /\d{1,2}/),

    counter_input: ($) =>
      choice(
        seq($.counter, "I", "(", choice($._word_operand, $.number), ")"),
        seq($.counter, /[RZA]/),
      ),

    counter_word: ($) => seq($.counter, field("field", "W")),

    timer: ($) => seq("T", /\d{1,3}/),

    timer_input: ($) =>
      choice(
        seq($.timer, "I", "(", choice($._word_operand, $.number), ")"),
        seq($.timer, /[AUD]/),
      ),

    comporator: ($) =>
      seq(
        "[",
        choice($._word_operand, $.number),
        choice(">", "=", "<"),
        choice($._word_operand, $.number),
        "]",
      ),

    signal_expression: ($) =>
      choice(
        $._signal_operand,
        $.paren_expression,
        $.not_expression,
        $.binary_signal_expression,
        $.comporator,
        $.signal_function,
      ),

    word_expression: ($) =>
      choice(
        $.number,
        $._word_operand,
        $.arithmetic_expression,
        $.word_binary_expression,
        $.word_function,
      ),

    arithmetic_expression: ($) =>
      seq(
        "[",
        choice($._word_operand, $.number),
        choice("+", "-"),
        choice($._word_operand, $.number),
        "]",
      ),

    word_binary_expression: ($) =>
      choice(
        prec.left(2, seq($.word_expression, "*", $.word_expression)),
        prec.left(1, seq($.word_expression, "+", $.word_expression)),
        prec.left(1, seq($.word_expression, "&", $.word_expression)),
      ),

    _word_param: ($) => choice($._word_operand, $.number),

    word_function: ($) =>
      choice(
        seq(
          choice("ENC", "DEC", "BCD", "BIN", "HIG", "LOW", "XCH"),
          "(",
          $._word_operand,
          ")",
        ),
        seq("[", "ABS", "(", $.arithmetic_expression, ")", "]"),
        seq(
          "MUX",
          "(",
          seq($._word_param, repeat(seq(",", $._word_param))),
          ")",
          ",",
          "(",
          seq($._signal_operand, repeat(seq(",", $._signal_operand))),
          ")",
        ),
      ),

    signal_function: ($) => seq("SGN", $.arithmetic_expression),

    block: ($) =>
      choice(
        seq(
          "DOF",
          optional(/\w+/),
          ":",
          $.signal_expression,
          repeat($.statement),
          /END[ ]*F/,
          optional(/\w+/),
          /[\n\r]/,
        ),
        seq(
          "DOE",
          optional(/\w+/),
          ":",
          optional($.signal_expression),
          repeat($.statement),
          /END[ ]*E/,
          optional(/\w+/),
          /[\n\r]/,
        ),
      ),

    // only one unary operand
    not_expression: ($) => seq("/", $.signal_expression),
    paren_expression: ($) => seq("(", $.signal_expression, ")"),

    binary_signal_expression: ($) =>
      choice(
        prec.left(2, seq($.signal_expression, "*", $.signal_expression)),
        prec.left(1, seq($.signal_expression, "+", $.signal_expression)),
        prec.left(1, seq($.signal_expression, "&", $.signal_expression)),
      ),

    symbol: ($) => /![a-zA-Z0-9@#\.'\?]+/,

    signal: ($) => /[IU]\d{1,3}[AKNT]\d{1,2}/,

    word: ($) => /W\d{1,3}[AKNT]\d{1}/,

    number: ($) => /[0-9][0-9A-F]{0,2}[DOH]?/,

    pulse: ($) => /P\d{1,2}/,

    cycle_directive: ($) => "$",

    comment: ($) => seq(";", /.*/),
  },
});
