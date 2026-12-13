import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Address,
  CheckoutStep,
  CustomerInfo,
  DeliveryMethodId,
} from "@/types/checkout";

const emptyCustomer: CustomerInfo = { name: "", email: "", phone: "" };
const emptyAddress: Address = {
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
};

interface CheckoutState {
  step: CheckoutStep;
  customer: CustomerInfo;
  address: Address;
  deliveryId: DeliveryMethodId;
  setCustomer: (customer: CustomerInfo) => void;
  setAddress: (address: Address) => void;
  setDelivery: (deliveryId: DeliveryMethodId) => void;
  goToStep: (step: CheckoutStep) => void;
  reset: () => void;
}

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      step: "customer",
      customer: emptyCustomer,
      address: emptyAddress,
      deliveryId: "standard",
      setCustomer: (customer) => set({ customer }),
      setAddress: (address) => set({ address }),
      setDelivery: (deliveryId) => set({ deliveryId }),
      goToStep: (step) => set({ step }),
      reset: () =>
        set({
          step: "customer",
          customer: emptyCustomer,
          address: emptyAddress,
          deliveryId: "standard",
        }),
    }),
    { name: "shopsphere-checkout" }
  )
);