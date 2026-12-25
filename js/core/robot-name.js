/* =====================================================================
   core/robot-name.js — robot name followed by its Elvish spelling.
   The Lami Elf font draws one block per Han character, so robot.elf holds
   homophones; robot.zhuyin is the reading for tooltips and screen readers.
   ===================================================================== */

import { el } from "./dom.js";

export function robotName(robot) {
  if (!robot.elf) return [robot.name];
  return [
    `${robot.name} `,
    el("span.elf-text", { role: "img", "aria-label": robot.zhuyin, title: robot.zhuyin, text: robot.elf }),
  ];
}
