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

export interface Invoice {
  id: string;
  orderId: string;
  client: { id: string; name: string; email: string };
  products: { productId: string; name: string; price: number }[];
  total: number;
  issuedAt: Date;
}

export class Application {
  readonly clients: ClientAdmFacadeInterface;
  readonly products: ProductAdmFacadeInterface;
  readonly catalog: CatalogFacade;
  readonly orders: MemoryOrders;
  private checkout: PlaceOrderUseCase;
  private invoices = new Map<string, Invoice>();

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
  }

  async placeOrder(input: { clientId: string; products: { productId: string }[] }) {
    const result = await this.checkout.execute(input);
    const client = await this.clients.find({ id: input.clientId });
    const order = await this.orders.findOrder(result.id);
    const invoice: Invoice = {
      id: result.id,
      orderId: result.id,
      client: { id: client.id, name: client.name, email: client.email },
      products: order.products.map((product) => ({
        productId: product.id.id,
        name: product.name,
        price: product.salesPrice,
      })),
      total: result.total,
      issuedAt: new Date(),
    };
    this.invoices.set(invoice.id, invoice);
    return result;
  }

  findInvoice(id: string): Invoice | undefined { return this.invoices.get(id); }
}

export function makeAddress(input: any): Address {
  return new Address(input.street, input.number, input.complement || "", input.city, input.state, input.zipCode || input.zipcode);
}

