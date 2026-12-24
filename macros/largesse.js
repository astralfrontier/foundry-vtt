import { forEveryPc } from "../src/characters";

const radioButton = (name, value, label) =>
  `<label for=${name}><input type="radio" name="${name}" value="${value}" /> ${label}</label>`;

try {
  const form = [
    foundry.applications.fields.createFormGroup({
      label: "Fabula Point award",
      input: foundry.applications.fields.createNumberInput({
        name: "amount",
        type: "number",
        min: 0,
        max: 99,
        step: 1,
        value: 1,
      }),
    }).outerHTML,
    foundry.applications.fields.createFormGroup({
      label: `Reason`,
      input: foundry.applications.fields.createTextInput({
        name: "reason",
        placeholder: "Fumble, Session Start, Villain etc.",
      }),
    }).outerHTML,
    radioButton("recipient", "everyone", "Every PC"),
    radioButton(
      "recipient",
      "sessionstart",
      "Everyone at 0 FP (Session Start)",
    ),
  ];

  forEveryPc((character) => {
    form.push(
      radioButton(
        "recipient",
        character._id,
        `${character.name} (${character.system.resources.fp.value} FP)`,
      ),
    );
  });

  const result = await foundry.applications.api.DialogV2.input({
    window: { title: "Largesse", resizable: true },
    position: {
      width: 860,
      height: 640,
    },
    content: form.join("\n"),
    ok: {
      label: "Grant",
    },
  });

  if (result) {
    const { amount, reason, recipient } = result;
    const characters = [];
    forEveryPc((character) => {
      if (
        recipient === "everyone" ||
        (recipient === "sessionstart" &&
          character.system.resources.fp.value == 0) ||
        recipient === character._id
      ) {
        characters.push(character);
      }
    });
    for (let character of characters) {
      await character.update({
        system: {
          resources: {
            fp: {
              value: character.system.resources.fp.value + amount,
            },
          },
        },
      });
    }
    const lf = new Intl.ListFormat("en");
    const names =
      characters.length === 0
        ? "nobody"
        : lf.format(characters.map((c) => c.name));
    ChatMessage.create({
      user: game.userId,
      content: `Granted <strong>${names}</strong> ${amount} Fabula Point${amount > 1 ? "s" : ""}<strong>${reason ? ": " : ""}${reason}</strong>`,
    });
  }
} catch (e) {
  ui.notifications.error(e.message);
}
