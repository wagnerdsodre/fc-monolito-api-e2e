import BaseEntity from "../../@shared/domain/entity/base.entity";
import Id from "../../@shared/domain/value-object/id.value-object";

export interface InvoiceItemsProps {
  id: string | Id;
  name: string;
  price: number;
}

export default class InvoiceItems extends BaseEntity {
  private readonly _name: string;
  private readonly _price: number;

  constructor(props: InvoiceItemsProps) {
    super(typeof props.id === "string" ? new Id(props.id) : props.id);
    this._name = props.name;
    this._price = props.price;
  }

  get name(): string { return this._name; }
  get price(): number { return this._price; }
}
