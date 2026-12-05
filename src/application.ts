import Address from "./modules/@shared/domain/value-object/address";
import Id from "./modules/@shared/domain/value-object/id.value-object";
import Client from "./modules/client-adm/domain/client.entity";
import ClientAdmFacade from "./modules/client-adm/facade/client-adm.facade";
import ClientGateway from "./modules/client-adm/gateway/client.gateway";
import ClientAdmFacadeInterface from "./modules/client-adm/facade/client-adm.facade.interface";
import AddClientUseCase from "./modules/client-adm/usecase/add-client/add-client.usecase";
import FindClientUseCase from "./modules/client-adm/usecase/find-client/find-client.usecase";
import ProductAdm from "./modules/product-adm/domain/product.entity";
import ProductAdmFacade from "./modules/product-adm/facade/product-adm.facade";
import ProductAdmFacadeInterface from "./modules/product-adm/facade/product-adm.facade.interface";
import ProductAdmGateway from "./modules/product-adm/gateway/product.gateway";
import AddProductUseCase from "./modules/product-adm/usecase/add-product/add-product.usecase";
import CheckStockUseCase from "./modules/product-adm/usecase/check-stock/check-stock.usecase";
import CatalogProduct from "./modules/store-catalog/domain/product.entity";
import CatalogFacade from "./modules/store-catalog/facade/store-catalog.facade";
import CatalogGateway from "./modules/store-catalog/gateway/product.gateway";
import FindProductUseCase from "./modules/store-catalog/usecase/find-product/find-product.usecase";
import FindAllProductsUseCase from "./modules/store-catalog/usecase/find-all-products/find-all-products.usecase";
import PlaceOrderUseCase from "./modules/checkout/usecase/place-order/place-order.usecase";
import Order from "./modules/checkout/domain/order.entity";
import CheckoutGateway from "./modules/checkout/gateway/checkout.gateway";
import InvoiceFacadeFactory from "./modules/invoice/factory/invoice.facade.factory";
import InvoiceFacadeInterface from "./modules/invoice/facade/invoice.facade.interface";

class MemoryClients implements ClientGateway {
  private clients = new Map<string, Client>();
  async add(client: Client): Promise<void> { this.clients.set(client.id.id, client); }
  async find(id: string): Promise<Client> {
    const client = this.clients.get(id);
    if (!client) throw new Error("Client not found");
    return client;
  }
}

class MemoryProducts implements ProductAdmGateway, CatalogGateway {
  private inventory = new Map<string, ProductAdm>();
  private catalog = new Map<string, CatalogProduct>();
  async add(product: ProductAdm): Promise<void> {
    this.inventory.set(product.id.id, product);
    this.catalog.set(product.id.id, new CatalogProduct({
      id: product.id,
      name: product.name,
      description: product.description,
      salesPrice: product.purchasePrice,
    }));
  }
  async find(id: string): Promise<any> {
    const product = this.inventory.get(id);
    const catalogProduct = this.catalog.get(id);
    if (!product || !catalogProduct) throw new Error(`Product with id ${id} not found`);
    // Stock and catalog use cases share this adapter but expose different product views.
    return Object.assign(product, { salesPrice: catalogProduct.salesPrice });
  }
  async findAll(): Promise<CatalogProduct[]> { return Array.from(this.catalog.values()); }
}

class MemoryOrders implements CheckoutGateway {
  private orders = new Map<string, Order>();
  async addOrder(order: Order): Promise<void> { this.orders.set(order.id.id, order); }
  async findOrder(id: string): Promise<Order | null> { return this.orders.get(id) || null; }
}

export class Application {
  readonly clients: ClientAdmFacadeInterface;
  readonly products: ProductAdmFacadeInterface;
  readonly catalog: CatalogFacade;
  readonly orders: MemoryOrders;
  readonly invoice: InvoiceFacadeInterface;
  private checkout: PlaceOrderUseCase;

  constructor() {
    const clientsRepo = new MemoryClients();
    this.clients = new ClientAdmFacade({
      addUsecase: new AddClientUseCase(clientsRepo),
      findUsecase: new FindClientUseCase(clientsRepo),
    });

    const productRepo = new MemoryProducts();
    this.products = new ProductAdmFacade({
      addUseCase: new AddProductUseCase(productRepo),
      stockUseCase: new CheckStockUseCase(productRepo),
    });
    this.catalog = new CatalogFacade({
      findUseCase: new FindProductUseCase(productRepo),
      findAllUseCase: new FindAllProductsUseCase(productRepo),
    });

    this.orders = new MemoryOrders();
    this.checkout = new PlaceOrderUseCase(this.clients, this.products, this.catalog, this.orders);
    this.invoice = InvoiceFacadeFactory.create();
  }

  async placeOrder(input: { clientId: string; products: { productId: string }[] }) {
    const result = await this.checkout.execute(input);
    const client = await this.clients.find({ id: input.clientId });
    const order = await this.orders.findOrder(result.id);
    if (!order) throw new Error("Order not found after checkout");

    const invoice = await this.invoice.generate({
      name: client.name,
      document: client.document,
      street: client.address.street,
      number: client.address.number,
      complement: client.address.complement,
      city: client.address.city,
      state: client.address.state,
      zipCode: client.address.zipCode,
      items: order.products.map((product) => ({
        id: product.id.id,
        name: product.name,
        price: product.salesPrice,
      })),
    });
    return { ...result, invoiceId: invoice.id };
  }

  findInvoice(id: string) { return this.invoice.find({ id }); }
}

export function makeAddress(input: any): Address {
  return new Address(input.street, input.number, input.complement || "", input.city, input.state, input.zipCode || input.zipcode);
}

