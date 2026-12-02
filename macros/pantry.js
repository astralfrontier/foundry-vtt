const RANDOM_INGREDIENT_TABLE = "sKStLRxDOy1yZkuJ";

function findSkillLevelByFuid(fuid) {
    const skillEntry = actor.items.find(item => item.type === 'skill' && item.system?.fuid === fuid);
    return skillEntry ? skillEntry.system.level.value : skillEntry;
}

const prompts = [
    '<div>How many ingredients do you want to draw for?</div>'
];

const cookingSl = findSkillLevelByFuid('cooking');
if (cookingSl) {
    prompts.push(`<div><strong>Cooking</strong>: ${cookingSl}</div>`);
}

const travelingCookSl = findSkillLevelByFuid('traveling-cook');
if (travelingCookSl) {
    prompts.push(`<div><strong>Traveling Cook</strong>: ${travelingCookSl * 2}</div>`);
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