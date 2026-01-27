import { ValueObject, ValidationException } from '@inventory-poc/ddd-building-blocks';

interface PropertyAddressProps extends Record<string, unknown> {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export class PropertyAddress extends ValueObject<PropertyAddressProps> {
  private constructor(props: PropertyAddressProps) {
    super(props);
  }

  static create(
    street: string,
    city: string,
    postalCode: string,
    country: string = 'France',
  ): PropertyAddress {
    PropertyAddress.validate(street, city, postalCode, country);

    return new PropertyAddress({
      street: street.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      country: country.trim(),
    });
  }

  private static validate(
    street: string,
    city: string,
    postalCode: string,
    country: string,
  ): void {
    const errors: string[] = [];

    if (!street || street.trim().length === 0) {
      errors.push('Street is required');
    }
    if (!city || city.trim().length === 0) {
      errors.push('City is required');
    }
    if (!postalCode || postalCode.trim().length === 0) {
      errors.push('Postal code is required');
    }
    if (!country || country.trim().length === 0) {
      errors.push('Country is required');
    }

    if (errors.length > 0) {
      throw new ValidationException(`Invalid property address: ${errors.join(', ')}`);
    }
  }

  get street(): string {
    return this.props.street;
  }

  get city(): string {
    return this.props.city;
  }

  get postalCode(): string {
    return this.props.postalCode;
  }

  get country(): string {
    return this.props.country;
  }

  format(): string {
    return `${this.street}, ${this.postalCode} ${this.city}, ${this.country}`;
  }
}
