const RANDOM_INGREDIENT_TABLE = "sKStLRxDOy1yZkuJ";

function findSkillByFuid(fuid) {
    return actor.items.find(item => item.system?.fuid === fuid);
}

const prompts = [
    '<div>How many ingredients do you want to draw for?</div>'
];

const cooking = findSkillByFuid('cooking');
if (cooking) {
    prompts.push(`<div><strong>Cooking</strong>: ${cooking.system.level.value}</div>`);
}

const travelingCook = findSkillByFuid('traveling-cook');
if (travelingCook) {
    prompts.push(`<div><strong>Traveling Cook</strong>: ${travelingCook.system.level.value * 2}</div>`);
}

prompts.push('<input name="drawCount" type="number" min="1" max="35" step="1" autofocus />')

const result = await foundry.applications.api.DialogV2.input({
    window: { title: "Draw Ingredients" },
    content: prompts.join('\n'),
    ok: {
        label: "Draw"
    }
});
if (result && parseInt(result.drawCount) > 0) {
    await game.tables.get(RANDOM_INGREDIENT_TABLE).drawMany(parseInt(result.drawCount));
}