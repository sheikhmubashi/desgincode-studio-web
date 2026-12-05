import { type SchemaTypeDefinition } from "sanity";
import { navigation } from "./navigation";
import { footer } from "./footer";
import { aboutPage } from "./aboutPage";
import { architecturePage } from "./architecturePage";
import { peoplePage } from "./peoplePage";
import { contactPage } from "./contactPage";
import { newsPost } from "./newsPost";
import { interiorsPage } from "./interiorsPage";
import { projectInquiry } from "./projectInquiry";
import { vendorApplication } from "./vendorApplication";
import { consultationPayment } from "./consultationPayment";

export const schema: { types: SchemaTypeDefinition[] } = {
 types: [
  // Singletons
  navigation,
  footer,
  aboutPage,
  architecturePage,
  interiorsPage,
  peoplePage,
  contactPage,
  projectInquiry,
  vendorApplication,
  consultationPayment,
  // Multi-document
  newsPost,
 ],
};
