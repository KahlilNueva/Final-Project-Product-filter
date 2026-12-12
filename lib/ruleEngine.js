// lib/ruleEngine.js

// 1. LEXER (Tokenizer)
export function tokenize(input) {
  const tokens = [];
  let cursor = 0;

  while (cursor < input.length) {
    const char = input[cursor];

    // Skip whitespace
    if (/\s/.test(char)) {
      cursor++;
      continue;
    }

    // Parentheses
    if (char === "(" || char === ")") {
      tokens.push({ type: "PAREN", value: char, position: cursor });
      cursor++;
      continue;
    }

    // Two-character comparison operators: ==, !=, >=, <=
    const twoChar = input.slice(cursor, cursor + 2);
    if (["==", "!=", ">=", "<="].includes(twoChar)) {
      tokens.push({ type: "OPERATOR", value: twoChar, position: cursor });
      cursor += 2;
      continue;
    }

    // Single-character comparison operators: >, <
    if (char === ">" || char === "<") {
      tokens.push({ type: "OPERATOR", value: char, position: cursor });
      cursor++;
      continue;
    }

    // String literals ("..." or '...')
    if (char === '"' || char === "'") {
      const quoteType = char;
      const start = cursor;
      cursor++; // skip opening quote
      let value = "";

      while (cursor < input.length && input[cursor] !== quoteType) {
        if (input[cursor] === "\\" && cursor + 1 < input.length) {
          cursor++;
          value += input[cursor];
        } else {
          value += input[cursor];
        }
        cursor++;
      }

      if (cursor >= input.length) {
        throw new Error(
          `Unterminated string literal starting at position ${start}`,
        );
      }

      cursor++; // skip closing quote
      tokens.push({ type: "STRING", value, position: start });
      continue;
    }

    // Numeric literals (integers and decimals, including negative numbers)
    if (
      /[0-9]/.test(char) ||
      (char === "-" && /[0-9]/.test(input[cursor + 1] || ""))
    ) {
      const start = cursor;
      let numStr = "";

      if (char === "-") {
        numStr += "-";
        cursor++;
      }

      let hasDot = false;
      while (
        cursor < input.length &&
        (/[0-9]/.test(input[cursor]) || input[cursor] === ".")
      ) {
        if (input[cursor] === ".") {
          if (hasDot) {
            throw new Error(`Invalid number format at position ${cursor}`);
          }
          hasDot = true;
        }
        numStr += input[cursor];
        cursor++;
      }

      tokens.push({ type: "NUMBER", value: Number(numStr), position: start });
      continue;
    }

    // Identifiers, Keywords (AND, OR, NOT), Booleans (true, false), and Word Operators (CONTAINS, IN)
    if (/[a-zA-Z_]/.test(char)) {
      const start = cursor;
      let word = "";

      while (cursor < input.length && /[a-zA-Z0-9_.]/.test(input[cursor])) {
        word += input[cursor];
        cursor++;
      }

      const upper = word.toUpperCase();

      if (upper === "AND" || upper === "OR") {
        tokens.push({ type: "LOGICAL", value: upper, position: start });
      } else if (upper === "NOT") {
        tokens.push({ type: "NOT", value: "NOT", position: start });
      } else if (upper === "CONTAINS") {
        tokens.push({ type: "OPERATOR", value: "CONTAINS", position: start });
      } else if (
        word.toLowerCase() === "true" ||
        word.toLowerCase() === "false"
      ) {
        tokens.push({
          type: "BOOLEAN",
          value: word.toLowerCase() === "true",
          position: start,
        });
      } else {
        tokens.push({ type: "IDENTIFIER", value: word, position: start });
      }
      continue;
    }

    throw new Error(`Unexpected character '${char}' at position ${cursor}`);
  }

  tokens.push({ type: "EOF", value: null, position: cursor });
  return tokens;
}

// 2. RECURSIVE DESCENT PARSER (Builds AST)
export function parse(tokens) {
  let current = 0;

  function peek() {
    return tokens[current];
  }

  function consume(expectedType, expectedValue = null) {
    const token = peek();
    if (token.type !== expectedType) {
      throw new Error(
        `Expected token type ${expectedType} but found ${token.type} ('${token.value}') at position ${token.position}`,
      );
    }
    if (expectedValue !== null && token.value !== expectedValue) {
      throw new Error(
        `Expected '${expectedValue}' but found '${token.value}' at position ${token.position}`,
      );
    }
    current++;
    return token;
  }

  // Grammar:
  // expression -> orExpr
  // orExpr     -> andExpr ( "OR" andExpr )*
  // andExpr    -> notExpr ( "AND" notExpr )*
  // notExpr    -> "NOT" notExpr | primary
  // primary    -> "(" expression ")" | comparison
  // comparison -> IDENTIFIER OPERATOR literal

  function parseExpression() {
    return parseOr();
  }

  function parseOr() {
    let left = parseAnd();
    while (peek().type === "LOGICAL" && peek().value === "OR") {
      const op = consume("LOGICAL", "OR");
      const right = parseAnd();
      left = {
        type: "LogicalExpression",
        operator: op.value,
        left,
        right,
      };
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (peek().type === "LOGICAL" && peek().value === "AND") {
      const op = consume("LOGICAL", "AND");
      const right = parseNot();
      left = {
        type: "LogicalExpression",
        operator: op.value,
        left,
        right,
      };
    }
    return left;
  }

  function parseNot() {
    if (peek().type === "NOT") {
      consume("NOT");
      const argument = parseNot();
      return {
        type: "UnaryExpression",
        operator: "NOT",
        argument,
      };
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const token = peek();

    if (token.type === "PAREN" && token.value === "(") {
      consume("PAREN", "(");
      const expr = parseExpression();
      consume("PAREN", ")");
      return expr;
    }

    return parseComparison();
  }

  function parseComparison() {
    const fieldToken = consume("IDENTIFIER");
    const operatorToken = consume("OPERATOR");
    const valueToken = peek();

    if (!["STRING", "NUMBER", "BOOLEAN"].includes(valueToken.type)) {
      throw new Error(
        `Expected a literal value (string, number, or boolean) after '${operatorToken.value}' at position ${valueToken.position}`,
      );
    }

    current++;

    return {
      type: "ComparisonExpression",
      field: fieldToken.value,
      operator: operatorToken.value,
      value: valueToken.value,
    };
  }

  if (peek().type === "EOF") {
    throw new Error("Rule expression cannot be empty.");
  }

  const ast = parseExpression();

  if (peek().type !== "EOF") {
    throw new Error(
      `Unexpected token '${peek().value}' at position ${peek().position}`,
    );
  }

  return ast;
}

// Helper to resolve nested fields like "specs.ram"
function resolveField(obj, path) {
  return path.split(".").reduce((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) {
      return acc[part];
    }
    return undefined;
  }, obj);
}

// 3. EVALUATOR (Executes AST against a product object)
export function evaluate(node, record) {
  if (!node) return false;

  switch (node.type) {
    case "LogicalExpression": {
      if (node.operator === "AND") {
        return evaluate(node.left, record) && evaluate(node.right, record);
      }
      if (node.operator === "OR") {
        return evaluate(node.left, record) || evaluate(node.right, record);
      }
      throw new Error(`Unsupported logical operator: ${node.operator}`);
    }

    case "UnaryExpression": {
      if (node.operator === "NOT") {
        return !evaluate(node.argument, record);
      }
      throw new Error(`Unsupported unary operator: ${node.operator}`);
    }

    case "ComparisonExpression": {
      const actualValue = resolveField(record, node.field);
      const targetValue = node.value;

      if (actualValue === undefined || actualValue === null) {
        return false;
      }

      switch (node.operator) {
        case "==":
          return actualValue === targetValue;
        case "!=":
          return actualValue !== targetValue;
        case ">":
          return actualValue > targetValue;
        case ">=":
          return actualValue >= targetValue;
        case "<":
          return actualValue < targetValue;
        case "<=":
          return actualValue <= targetValue;
        case "CONTAINS":
          if (typeof actualValue === "string") {
            return actualValue
              .toLowerCase()
              .includes(String(targetValue).toLowerCase());
          }
          if (Array.isArray(actualValue)) {
            return actualValue.some(
              (item) =>
                String(item).toLowerCase() ===
                String(targetValue).toLowerCase(),
            );
          }
          return false;
        default:
          throw new Error(`Unsupported comparison operator: ${node.operator}`);
      }
    }

    default:
      throw new Error(`Unknown AST node type: ${node.type}`);
  }
}

// 4. CONVENIENCE PIPELINE (Lex -> Parse -> Filter Dataset)
export function filterProductsWithEngine(ruleString, products) {
  const tokens = tokenize(ruleString);
  const ast = parse(tokens);
  const matchedProducts = products.filter((product) => evaluate(ast, product));

  return {
    tokens,
    ast,
    matchedProducts,
  };
}
