import InvoiceFacadeFactory from "../factory/invoice.facade.factory";

describe("InvoiceFacade", () => {
  it("generates an invoice and exposes it through find", async () => {
    const facade = InvoiceFacadeFactory.create();
    const generated = await facade.generate({
      name: "Katherine Johnson",
      document: "11122233344",
      street: "Orbit Road",
      number: "42",
      complement: "",
      city: "Hampton",
      state: "VA",
      zipCode: "23666",
      items: [{ id: "math-book", name: "Orbital Mechanics", price: 50 }],
    });

    const found = await facade.find({ id: generated.id });

    expect(generated.id).toBeTruthy();
    expect(generated.total).toBe(50);
    expect(found).toMatchObject({
      id: generated.id,
      name: "Katherine Johnson",
      document: "11122233344",
      items: [{ id: "math-book", name: "Orbital Mechanics", price: 50 }],
      total: 50,
    });
  });
});
