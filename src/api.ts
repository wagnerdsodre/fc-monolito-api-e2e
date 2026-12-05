import express, { Request, Response, NextFunction } from "express";
import { v4 as uuid } from "uuid";
import { Application, makeAddress } from "./application";

export function createApp(application = new Application()) {
  const app = express();
  app.use(express.json());

  app.post("/products", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.body.id || uuid();
      await application.products.addProduct({
        id,
        name: req.body.name,
        description: req.body.description,
        purchasePrice: Number(req.body.purchasePrice),
        stock: Number(req.body.stock),
      });
      res.status(201).json({
        id,
        name: req.body.name,
        description: req.body.description,
        purchasePrice: Number(req.body.purchasePrice),
        stock: Number(req.body.stock),
      });
    } catch (error) { next(error); }
  });

  app.post("/clients", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.body.id || uuid();
      await application.clients.add({
        id,
        name: req.body.name,
        email: req.body.email,
        document: req.body.document,
        address: makeAddress(req.body.address),
      });
      res.status(201).json({ id, name: req.body.name, email: req.body.email, document: req.body.document, address: req.body.address });
    } catch (error) { next(error); }
  });

  app.post("/checkout", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await application.placeOrder(req.body);
      res.status(201).json(result);
    } catch (error) { next(error); }
  });

  app.get("/invoice/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const invoice = await application.findInvoice(req.params.id);
      if (!invoice) return res.status(404).json({ error: "Invoice not found" });
      return res.status(200).json(invoice);
    } catch (error) { next(error); }
  });

  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(400).json({ error: error.message });
  });

  return app;
}

const app = createApp();
export default app;
