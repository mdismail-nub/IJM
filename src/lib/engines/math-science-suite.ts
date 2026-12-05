import { MATH_SCIENCE_ALGEBRA_TOOLS } from "./math-science-algebra";
import { MATH_SCIENCE_CHEM_CS_TOOLS } from "./math-science-chem-cs";
import { MATH_SCIENCE_PHYSICS_TOOLS } from "./math-science-physics";
import { MATH_SCIENCE_STATS_TOOLS } from "./math-science-stats";
import { MATH_SCIENCE_STUDY_TOOLS } from "./math-science-study";
import type { EngineToolSpec } from "./types";

export const MATH_SCIENCE_SUITE_TOOLS: EngineToolSpec[] = [
  ...MATH_SCIENCE_STUDY_TOOLS,
  ...MATH_SCIENCE_ALGEBRA_TOOLS,
  ...MATH_SCIENCE_PHYSICS_TOOLS,
  ...MATH_SCIENCE_CHEM_CS_TOOLS,
  ...MATH_SCIENCE_STATS_TOOLS,
];
