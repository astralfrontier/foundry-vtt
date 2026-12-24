import { sl } from "../src/characters";

try {
  const ingredientTasteTable = game.tables.find(
    (table) => table.name === "Ingredient Taste",
  );
  if (!ingredientTasteTable) {
    ui.notifications.error(`Cannot find "Ingredient Taste" table`);
  }

  const options = [];

  const cookingSl = sl("cooking");
  const travelingCookSl = sl("traveling-cook");

  if (travelingCookSl) {
    options.push({
      value: `${travelingCookSl * 2}`,
      label: `Traveling Cook (SL ${travelingCookSl})`,
    });
  }
  if (cookingSl) {
    options.push({ value: `${cookingSl}`, label: `Cooking (SL ${cookingSl})` });
  }
  options.push({ value: `0`, label: `Other` });
  options[0].selected = true;

  const form = [
    foundry.applications.fields.createFormGroup({
      label: "Source",
      input: foundry.applications.fields.createSelectInput({
        name: "count",
        options: options,
      }),
    }).outerHTML,
    foundry.applications.fields.createFormGroup({
      label: "Other Amount",
      input: foundry.applications.fields.createNumberInput({
        name: "countother",
        min: 1,
        max: 99,
        step: 1,
        type: "number",
        value: 1
      }),
    }).outerHTML,
  ];

  const result = await foundry.applications.api.DialogV2.input({
    window: { title: "Draw Ingredients" },
    content: form.join("\n"),
    ok: {
      label: "Draw",
    },
  });
  if (result) {
    const { count, countother } = result;
    const finalAmount = parseInt(count) || countother;
    if (finalAmount > 0) {
      await ingredientTasteTable.drawMany(finalAmount);
    }
  }
} catch (e) {
  ui.notifications.error(e.message);
}
