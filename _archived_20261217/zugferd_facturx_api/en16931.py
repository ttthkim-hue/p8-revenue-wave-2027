from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from typing import List, Optional

CII_NS = "urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"
RAM_NS = "urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"
UDT_NS = "urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100"
QDT_NS = "urn:un:unece:uncefact:data:standard:QualifiedDataType:100"

PROFILE_URNS = {
    "FACTURX_COMFORT": "urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:comfort",
    "ZUGFERD_EN16931": "urn:cen.eu:en16931:2017",
    "XRECHNUNG_3": "urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0",
}

VAT_RE = re.compile(r"^[A-Z]{2}[A-Za-z0-9]{2,14}$")
DATE_RE = re.compile(r"^\d{8}$")


@dataclass
class InvoiceLine:
    line_id: str
    name: str
    quantity: Decimal
    unit_code: str
    unit_price: Decimal
    vat_rate_pct: Decimal


@dataclass
class InvoiceInput:
    invoice_number: str
    issue_date_yyyymmdd: str
    currency: str
    seller_name: str
    seller_country: str
    seller_vat_id: str
    buyer_name: str
    buyer_country: str
    buyer_vat_id: Optional[str]
    lines: List[InvoiceLine]
    profile: str = "FACTURX_COMFORT"
    due_date_yyyymmdd: Optional[str] = None


def _q2(val: Decimal) -> Decimal:
    return val.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def build_en16931_xml(inv: InvoiceInput) -> bytes:
    if inv.profile not in PROFILE_URNS:
        raise ValueError(f"Unsupported profile: {inv.profile}")
    if not DATE_RE.match(inv.issue_date_yyyymmdd):
        raise ValueError("issue_date_yyyymmdd must be YYYYMMDD")
    if not VAT_RE.match(inv.seller_vat_id):
        raise ValueError(f"Invalid EU seller VAT ID: {inv.seller_vat_id}")

    ET.register_namespace("rsm", CII_NS)
    ET.register_namespace("ram", RAM_NS)
    ET.register_namespace("udt", UDT_NS)
    ET.register_namespace("qdt", QDT_NS)

    root = ET.Element(f"{{{CII_NS}}}CrossIndustryInvoice")
    ctx = ET.SubElement(root, f"{{{CII_NS}}}ExchangedDocumentContext")
    guideline = ET.SubElement(ctx, f"{{{RAM_NS}}}GuidelineSpecifiedDocumentContextParameter")
    ET.SubElement(guideline, f"{{{RAM_NS}}}ID").text = PROFILE_URNS[inv.profile]

    doc = ET.SubElement(root, f"{{{CII_NS}}}ExchangedDocument")
    ET.SubElement(doc, f"{{{RAM_NS}}}ID").text = inv.invoice_number
    ET.SubElement(doc, f"{{{RAM_NS}}}TypeCode").text = "380"
    idt = ET.SubElement(doc, f"{{{RAM_NS}}}IssueDateTime")
    dt_str = ET.SubElement(idt, f"{{{UDT_NS}}}DateTimeString", format="102")
    dt_str.text = inv.issue_date_yyyymmdd

    tx = ET.SubElement(root, f"{{{CII_NS}}}SupplyChainTradeTransaction")

    net_total = Decimal("0.00")
    tax_total = Decimal("0.00")

    for line in inv.lines:
        line_net = _q2(line.quantity * line.unit_price)
        line_tax = _q2(line_net * line.vat_rate_pct / Decimal("100"))
        net_total += line_net
        tax_total += line_tax

        li = ET.SubElement(tx, f"{{{RAM_NS}}}IncludedSupplyChainTradeLineItem")
        assoc = ET.SubElement(li, f"{{{RAM_NS}}}AssociatedDocumentLineDocument")
        ET.SubElement(assoc, f"{{{RAM_NS}}}LineID").text = line.line_id

        prod = ET.SubElement(li, f"{{{RAM_NS}}}SpecifiedTradeProduct")
        ET.SubElement(prod, f"{{{RAM_NS}}}Name").text = line.name

        agree = ET.SubElement(li, f"{{{RAM_NS}}}SpecifiedLineTradeAgreement")
        net_p = ET.SubElement(agree, f"{{{RAM_NS}}}NetPriceProductTradePrice")
        ET.SubElement(net_p, f"{{{RAM_NS}}}ChargeAmount").text = str(_q2(line.unit_price))

        deliv = ET.SubElement(li, f"{{{RAM_NS}}}SpecifiedLineTradeDelivery")
        bq = ET.SubElement(deliv, f"{{{RAM_NS}}}BilledQuantity", unitCode=line.unit_code)
        bq.text = str(line.quantity)

        settle = ET.SubElement(li, f"{{{RAM_NS}}}SpecifiedLineTradeSettlement")
        ltax = ET.SubElement(settle, f"{{{RAM_NS}}}ApplicableTradeTax")
        ET.SubElement(ltax, f"{{{RAM_NS}}}TypeCode").text = "VAT"
        ET.SubElement(ltax, f"{{{RAM_NS}}}CategoryCode").text = "S" if line.vat_rate_pct > 0 else "Z"
        ET.SubElement(ltax, f"{{{RAM_NS}}}RateApplicablePercent").text = str(_q2(line.vat_rate_pct))
        lsum = ET.SubElement(settle, f"{{{RAM_NS}}}SpecifiedTradeSettlementLineMonetarySummation")
        ET.SubElement(lsum, f"{{{RAM_NS}}}LineTotalAmount").text = str(line_net)

    gross_total = _q2(net_total + tax_total)

    header_agree = ET.SubElement(tx, f"{{{RAM_NS}}}ApplicableHeaderTradeAgreement")
    seller = ET.SubElement(header_agree, f"{{{RAM_NS}}}SellerTradeParty")
    ET.SubElement(seller, f"{{{RAM_NS}}}Name").text = inv.seller_name
    s_addr = ET.SubElement(seller, f"{{{RAM_NS}}}PostalTradeAddress")
    ET.SubElement(s_addr, f"{{{RAM_NS}}}CountryID").text = inv.seller_country
    s_tax = ET.SubElement(seller, f"{{{RAM_NS}}}SpecifiedTaxRegistration")
    ET.SubElement(s_tax, f"{{{RAM_NS}}}ID", schemeID="VA").text = inv.seller_vat_id

    buyer = ET.SubElement(header_agree, f"{{{RAM_NS}}}BuyerTradeParty")
    ET.SubElement(buyer, f"{{{RAM_NS}}}Name").text = inv.buyer_name
    b_addr = ET.SubElement(buyer, f"{{{RAM_NS}}}PostalTradeAddress")
    ET.SubElement(b_addr, f"{{{RAM_NS}}}CountryID").text = inv.buyer_country
    if inv.buyer_vat_id:
        b_tax = ET.SubElement(buyer, f"{{{RAM_NS}}}SpecifiedTaxRegistration")
        ET.SubElement(b_tax, f"{{{RAM_NS}}}ID", schemeID="VA").text = inv.buyer_vat_id

    ET.SubElement(tx, f"{{{RAM_NS}}}ApplicableHeaderTradeDelivery")

    header_settle = ET.SubElement(tx, f"{{{RAM_NS}}}ApplicableHeaderTradeSettlement")
    ET.SubElement(header_settle, f"{{{RAM_NS}}}InvoiceCurrencyCode").text = inv.currency
    if inv.due_date_yyyymmdd:
        terms = ET.SubElement(header_settle, f"{{{RAM_NS}}}SpecifiedTradePaymentTerms")
        dd = ET.SubElement(terms, f"{{{RAM_NS}}}DueDateDateTime")
        ET.SubElement(dd, f"{{{UDT_NS}}}DateTimeString", format="102").text = inv.due_date_yyyymmdd

    summ = ET.SubElement(header_settle, f"{{{RAM_NS}}}SpecifiedTradeSettlementHeaderMonetarySummation")
    ET.SubElement(summ, f"{{{RAM_NS}}}LineTotalAmount").text = str(net_total)
    ET.SubElement(summ, f"{{{RAM_NS}}}TaxBasisTotalAmount").text = str(net_total)
    ET.SubElement(summ, f"{{{RAM_NS}}}TaxTotalAmount", currencyID=inv.currency).text = str(tax_total)
    ET.SubElement(summ, f"{{{RAM_NS}}}GrandTotalAmount").text = str(gross_total)
    ET.SubElement(summ, f"{{{RAM_NS}}}DuePayableAmount").text = str(gross_total)

    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


def validate_en16931_xml(xml_bytes: bytes) -> dict:
    errors: List[str] = []
    try:
        root = ET.fromstring(xml_bytes)
    except ET.ParseError as exc:
        return {"valid": False, "errors": [f"XML parse error: {exc}"], "summary": {}}

    ns = {"rsm": CII_NS, "ram": RAM_NS, "udt": UDT_NS}
    guideline = root.findtext(".//ram:GuidelineSpecifiedDocumentContextParameter/ram:ID", namespaces=ns)
    inv_id = root.findtext("./rsm:ExchangedDocument/ram:ID", namespaces=ns)
    currency = root.findtext(".//ram:ApplicableHeaderTradeSettlement/ram:InvoiceCurrencyCode", namespaces=ns)
    seller_name = root.findtext(".//ram:SellerTradeParty/ram:Name", namespaces=ns)
    seller_vat = root.findtext(".//ram:SellerTradeParty/ram:SpecifiedTaxRegistration/ram:ID", namespaces=ns)
    buyer_name = root.findtext(".//ram:BuyerTradeParty/ram:Name", namespaces=ns)

    if not guideline:
        errors.append("Missing BT-24 GuidelineSpecifiedDocumentContextParameter/ID")
    if not inv_id:
        errors.append("Missing BT-1 ExchangedDocument/ID")
    if not currency or len(currency) != 3:
        errors.append("Missing or invalid BT-5 InvoiceCurrencyCode")
    if not seller_name:
        errors.append("Missing BT-27 SellerTradeParty/Name")
    if not seller_vat or not VAT_RE.match(seller_vat):
        errors.append("Missing or invalid BT-31 Seller VAT ID")
    if not buyer_name:
        errors.append("Missing BT-44 BuyerTradeParty/Name")

    line_items = root.findall(".//ram:IncludedSupplyChainTradeLineItem", namespaces=ns)
    if not line_items:
        errors.append("At least one IncludedSupplyChainTradeLineItem is required")

    calc_net = Decimal("0.00")
    calc_tax = Decimal("0.00")
    for li in line_items:
        lt_str = li.findtext(".//ram:LineTotalAmount", namespaces=ns)
        rate_str = li.findtext(".//ram:ApplicableTradeTax/ram:RateApplicablePercent", namespaces=ns) or "0"
        if lt_str is None:
            errors.append("Line item missing LineTotalAmount")
            continue
        lt = Decimal(lt_str)
        rate = Decimal(rate_str)
        calc_net += lt
        calc_tax += _q2(lt * rate / Decimal("100"))

    summ_net_s = root.findtext(".//ram:SpecifiedTradeSettlementHeaderMonetarySummation/ram:LineTotalAmount", namespaces=ns)
    summ_tax_s = root.findtext(".//ram:SpecifiedTradeSettlementHeaderMonetarySummation/ram:TaxTotalAmount", namespaces=ns)
    summ_grand_s = root.findtext(".//ram:SpecifiedTradeSettlementHeaderMonetarySummation/ram:GrandTotalAmount", namespaces=ns)

    if summ_net_s is None or summ_grand_s is None:
        errors.append("Missing HeaderMonetarySummation totals")
    else:
        summ_net = Decimal(summ_net_s)
        summ_tax = Decimal(summ_tax_s or "0.00")
        summ_grand = Decimal(summ_grand_s)
        if abs(summ_net - calc_net) > Decimal("0.02"):
            errors.append(f"BR-CO-10 LineTotalAmount mismatch: header={summ_net} vs lines={calc_net}")
        if abs((summ_net + summ_tax) - summ_grand) > Decimal("0.02"):
            errors.append(f"BR-CO-15 GrandTotalAmount mismatch: {summ_net}+{summ_tax} != {summ_grand}")

    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "summary": {
            "invoice_number": inv_id,
            "guideline": guideline,
            "currency": currency,
            "seller": seller_name,
            "buyer": buyer_name,
            "line_count": len(line_items),
            "net_total": str(calc_net),
            "tax_total": str(calc_tax),
            "grand_total": summ_grand_s,
        },
    }
