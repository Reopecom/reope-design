## Ribbon icons

UI icons inside a tool are Lucide (see [Icons](#icons)). Icons on the Revit ribbon need their own spec, and only part of it is decided.

These parts are decided:

- Each command has a 16 px icon for small buttons and a 32 px icon for large buttons.
- Each size has a light and a dark variant, because the ribbon can be dark in Revit 2024 and later.

**To be decided by the owner:** the grid, the stroke width, the colour rules, the export settings, and how a tool changes to the dark variant when Revit changes its theme. Toolbox loads one small and one large image for each tool today, with no dark variant.
