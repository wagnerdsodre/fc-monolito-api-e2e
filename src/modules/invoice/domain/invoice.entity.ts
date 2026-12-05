import BaseEntity from "../../@shared/domain/entity/base.entity";
import Id from "../../@shared/domain/value-object/id.value-object";
import Address from "./address.value-object";
import InvoiceItems from "./invoice-items.entity";

export interface InvoiceProps {
  id?: string | Id;
  name: string;
  document: string;
  address: Address;
  items: InvoiceItems[];
  createdAt?: Date;
  updatedAt?: Date;
}

export default class Invoice extends BaseEntity {
  private readonly _name: string;
  private readonly _document: string;
  private readonly _address: Address;
  private readonly _items: InvoiceItems[];

  constructor(props: InvoiceProps) {
    super(
      typeof props.id === "string" ? new Id(props.id) : props.id,
      props.createdAt,
      props.updatedAt
    );
    this._name = props.name;
    this._document = props.document;
    this._address = props.address;
    this._items = props.items;
  }

  get name(): string { return this._name; }
  get document(): string { return this._document; }
  get address(): Address { return this._address; }
  get items(): InvoiceItems[] { return this._items; }
  get total(): number { return this._items.reduce((sum, item) => sum + item.price, 0); }
}
