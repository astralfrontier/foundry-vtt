import { pcs } from "../src/characters";

try {
  const options = [
    { group: "Group", value: "everyone", label: "Everyone", selected: true },
    {
      group: "Group",
      value: "sessionstart",
      label: "Session Start (any PC at 0 FP)",
    },
    ...pcs().map((pc) => ({
      group: "PCs",
      value: pc._id,
      label: `${pc.name} (${pc.system.resources.fp.value} FP)`,
    })),
  ];

  const form = [
    foundry.applications.fields.createFormGroup({
      label: "Fabula Points",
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
    foundry.applications.fields.createFormGroup({
      label: "Recipient",
      input: foundry.applications.fields.createSelectInput({
        name: "recipient",
        groups: ["Group", "PCs"],
        options: options,
      }),
    }).outerHTML,
  ];

  const result = await foundry.applications.api.DialogV2.input({
    window: { title: "Largesse", resizable: true },
    position: {
      width: 'auto',
      height: 'auto',
    },
    content: form.join("\n"),
    ok: {
      label: "Grant",
    },
  });

  if (result) {
    const { amount, reason, recipient } = result;
    const characters = pcs().filter(
      (pc) =>
        recipient === "everyone" ||
        (recipient === "sessionstart" && pc.system.resources.fp.value == 0) ||
        recipient === pc._id,
    );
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
      content: `Granted <strong>${names}</strong> ${amount} Fabula Point${amount == 1 ? "" : "s"}<strong>${reason ? ": " : ""}${reason}</strong>`,
    });
  }
} catch (e) {
  ui.notifications.error(e.message);
}
