import request from "supertest";
import { createApp } from "./api";

describe("HTTP purchase flow", () => {
  const app = createApp();

  it("creates a product and returns its representation", async () => {
    const response = await request(app).post("/products").send({
      id: "product-1",
      name: "Course",
      description: "Full Cycle course",
      purchasePrice: 100,
      stock: 5,
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ id: "product-1", name: "Course", purchasePrice: 100, stock: 5 });
  });

  it("creates a client and returns its representation", async () => {
    const response = await request(app).post("/clients").send({
      id: "client-1",
      name: "Ada Lovelace",
      email: "ada@example.com",
      document: "12345678900",
      address: { street: "Main Street", number: "10", complement: "Apt 2", city: "London", state: "LN", zipCode: "12345" },
    });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ id: "client-1", name: "Ada Lovelace", email: "ada@example.com", document: "12345678900" });
    expect(response.body.address).toMatchObject({ street: "Main Street", number: "10", city: "London", state: "LN", zipCode: "12345" });
  });

  it("processes checkout and returns the generated invoice", async () => {
    const checkout = await request(app).post("/checkout").send({
      clientId: "client-1",
      products: [{ productId: "product-1" }],
    });

    expect(checkout.status).toBe(201);
    expect(checkout.body).toMatchObject({ total: 100, products: [{ productId: "product-1" }] });
    expect(checkout.body.id).toBeTruthy();

    expect(checkout.body.invoiceId).toBeTruthy();
    const invoice = await request(app).get(`/invoice/${checkout.body.invoiceId}`);
    expect(invoice.status).toBe(200);
    expect(invoice.body).toMatchObject({
      id: checkout.body.invoiceId,
      name: "Ada Lovelace",
      document: "12345678900",
      address: { street: "Main Street", number: "10", city: "London", state: "LN", zipCode: "12345" },
      items: [{ id: "product-1", name: "Course", price: 100 }],
      total: 100,
    });
    expect(invoice.body.createdAt).toBeTruthy();
  });
});
