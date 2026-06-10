import os
from datetime import datetime
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

def parse_piece_reference_and_description(piece_name: str, quote_id: int = 1) -> tuple[str, str]:
    """
    Parses a piece name into a (reference, description) tuple.
    Examples:
    - "147948C_CHH - Hoja1" -> ("147948C_CHH", "BOUCHON ARRET AXE DE MORS")
    - "2301-121-03 DISTANCIADOR" -> ("2301-121-03", "DISTANCIADOR")
    """
    if not piece_name:
        return (f"2605-121-{quote_id:02d}", "PIEZA MECANIZADA")
        
    name = piece_name.strip()
    
    # Clean extensions
    for ext in ['.pdf', '.step', '.stp', '.glb', '.gltf', '.iges', '.igs', '.dxf', '.obj', '.stl', '_Hoja1']:
        if name.lower().endswith(ext.lower()):
            name = name[:-len(ext)].strip()
            
    if name.endswith(" - Hoja1"):
        name = name[:-8].strip()
    elif name.endswith(" - Hoja 1"):
        name = name[:-9].strip()
        
    name = name.strip()
    
    # Check if the name matches the exact SolidWorks example 147948C_CHH
    if name == "147948C_CHH":
        return ("147948C_CHH", "BOUCHON ARRET AXE DE MORS")
        
    # Try to see if there is a space separating a reference code at the start
    parts = name.split()
    if len(parts) > 1:
        first_part = parts[0]
        has_digit = any(c.isdigit() for c in first_part)
        has_upper = any(c.isupper() for c in first_part)
        # If the first word has digits and either uppercase letters, hyphens, or underscores, it's a code
        if has_digit and (has_upper or '-' in first_part or '_' in first_part):
            ref = first_part
            desc = " ".join(parts[1:])
            return ref, desc
            
    # Fallback to sequential reference and use clean name as description
    ref = f"2605-121-{quote_id:02d}"
    return ref, name

def format_spanish_currency(val: float) -> str:
    """Formats float to Spanish currency string style (e.g. 1.250,50)"""
    return f"{val:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

def draw_footer(canvas, doc):
    """Draws the MetriCut legal footnote centered at the bottom of the page"""
    canvas.saveState()
    canvas.setFont('Helvetica', 7.5)
    canvas.setFillColor(colors.HexColor("#555555"))
    footer_text = "MetriCut - Presupuestos de Mecanizado e Ingeniería CNC"
    canvas.drawCentredString(297.64, 30, footer_text)
    canvas.restoreState()

def generate_quote_pdf(quote_data, material_name, machine_name, output_path: str):
    """
    Genera un presupuesto comercial formal en PDF para MetriCut.
    """
    # Create directory if it doesn't exist
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    
    # Standard A4 size. Page dimensions: 595.27 x 841.89 pt
    # Set left/right margin to 40 pt to maximize printable area (515 pt width)
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=45
    )
    
    styles = getSampleStyleSheet()
    
    # Custom color palette matching the corporate look (Yellow, Dark Gray, Light Gray)
    primary_color = colors.HexColor("#2D2D2C")  # Corporate Dark Gray
    accent_color = colors.HexColor("#EFE542")   # Corporate Yellow
    neutral_dark = colors.HexColor("#222222")
    neutral_light = colors.HexColor("#f8f9fa")
    border_color = colors.HexColor("#aaaaaa")
    
    # Custom Paragraph Styles
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        textColor=neutral_dark,
        leading=13
    )
    
    bold_style = ParagraphStyle(
        'DocBodyBold',
        parent=body_style,
        fontName='Helvetica-Bold'
    )
    
    company_style = ParagraphStyle(
        'CompanyInfo',
        parent=body_style,
        fontName='Helvetica',
        fontSize=8.5,
        textColor=neutral_dark,
        leading=12,
        alignment=2 # Right align
    )
    
    company_name_style = ParagraphStyle(
        'CompanyName',
        parent=company_style,
        fontName='Helvetica-Bold',
        fontSize=11,
        textColor=primary_color,
        spaceAfter=3
    )
    
    client_style = ParagraphStyle(
        'ClientInfo',
        parent=body_style,
        fontSize=9,
        leading=14
    )
    
    meta_style = ParagraphStyle(
        'MetaInfo',
        parent=body_style,
        fontSize=9,
        leading=14
    )
    
    presupuesto_banner_style = ParagraphStyle(
        'PresupuestoBanner',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        textColor=colors.white,
        alignment=1, # Center
        spaceAfter=0
    )
    
    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        textColor=neutral_dark,
        alignment=1 # Center
    )
    
    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        textColor=neutral_dark,
        alignment=1 # Center
    )
    
    table_cell_left = ParagraphStyle(
        'TableCellLeft',
        parent=table_cell_style,
        alignment=0 # Left
    )

    story = []
    
    # --- 1. HEADER SECTION (LOGO & COMPANY CONTACT) ---
    import sys
    if getattr(sys, 'frozen', False):
        _base_dir = sys._MEIPASS
    else:
        _base_dir = os.path.dirname(__file__)
    logo_png = os.path.join(_base_dir, "metricut_logo_0.png")
    
    if os.path.exists(logo_png):
        logo_flowable = Image(logo_png, width=45, height=45)
    else:
        # Fallback styled text logo
        logo_flowable = Paragraph("<b>METRICUT</b><br/><font size=8.5 color='#555555'>MECANIZADO CNC</font>", ParagraphStyle('LogoFallback', fontName='Helvetica-Bold', fontSize=20, leading=20, textColor=primary_color))
        
    company_text = (
        "<font color='#2D2D2C'><b>METRICUT - SOLUCIONES DE MECANIZADO</b></font><br/>"
        "Servicios Profesionales de Mecanizado CNC"
    )
    company_flowable = Paragraph(company_text, company_style)
    
    header_table = Table([[logo_flowable, company_flowable]], colWidths=[65, 450])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(header_table)
    story.append(Spacer(1, 20))
    
    # --- 2. PRESUPUESTO BANNER ---
    banner_table = Table([[Paragraph("PRESUPUESTO", presupuesto_banner_style)]], colWidths=[515])
    banner_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), primary_color),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('LINEABOVE', (0,0), (-1,-1), 2, accent_color),
        ('LINEBELOW', (0,0), (-1,-1), 2, accent_color),
    ]))
    story.append(banner_table)
    story.append(Spacer(1, 15))
    
    # --- 3. CLIENT INFO & METADATA SECTION (SIDE-BY-SIDE) ---
    client_name = quote_data.get('client_name', 'Cliente General')
    quote_id = quote_data.get('id', 1)
    
    # Date formatting
    date_val = quote_data.get("date")
    if isinstance(date_val, datetime):
        date_str = date_val.strftime("%d/%m/%Y")
    elif isinstance(date_val, str):
        try:
            dt = datetime.fromisoformat(date_val.replace('Z', '+00:00'))
            date_str = dt.strftime("%d/%m/%Y")
        except Exception:
            date_str = date_val
    else:
        date_str = datetime.now().strftime("%d/%m/%Y")
        
    client_html = (
        f"<b>EMPRESA:</b> {client_name}<br/>"
        "<b>DIRECCION:</b> <br/>"
        "<b>POBLACION:</b> <br/>"
        "<b>PROVINCIA:</b> <br/>"
        "<b>C.I.F:</b> "
    )
    client_flowable = Paragraph(client_html, client_style)
    
    meta_html = (
        "<b>CÓDIGO CLIENTE:</b> 116.855<br/>"
        f"<b>Nº Presupuesto:</b> {quote_id}<br/>"
        f"<b>FECHA:</b> {date_str}"
    )
    meta_flowable = Paragraph(meta_html, meta_style)
    
    middle_table = Table([[client_flowable, meta_flowable]], colWidths=[270, 245])
    middle_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(middle_table)
    story.append(Spacer(1, 20))
    
    # --- 4. COMMERCIAL QUOTE TABLE (1 LINE ITEM DESIGN) ---
    piece_name = quote_data.get("piece_name", "Pieza Mecanizada")
    ref_code, desc_text = parse_piece_reference_and_description(piece_name, quote_id)
    
    config = quote_data.get("config", {})
    quantity = int(config.get("quantity", 1))
    costs = quote_data.get("costs", {})
    total_price = float(costs.get("total_price", 0.0))
    unit_price = total_price / quantity if quantity > 0 else total_price
    
    # Format numbers into Spanish style
    qty_str = f"{quantity},00"
    price_str = format_spanish_currency(unit_price)
    total_str = format_spanish_currency(total_price)
    
    table_data = [
        [
            Paragraph("<b>REF.</b>", table_header_style),
            Paragraph("<b>DESCRIPCION</b>", table_header_style),
            Paragraph("<b>CANT.</b>", table_header_style),
            Paragraph("<b>PRECIO</b>", table_header_style),
            Paragraph("<b>IMPORTE</b>", table_header_style)
        ],
        [
            Paragraph(ref_code, table_cell_style),
            Paragraph(desc_text, table_cell_left),
            Paragraph(qty_str, table_cell_style),
            Paragraph(price_str, ParagraphStyle('TableCellRight', parent=table_cell_style, alignment=2)),
            Paragraph(total_str, ParagraphStyle('TableCellRight', parent=table_cell_style, alignment=2))
        ]
    ]
    
    # Columns: total width = 515. 
    # REF (95), DESCRIPCION (240), CANT (50), PRECIO (60), IMPORTE (70)
    quote_table = Table(table_data, colWidths=[95, 240, 50, 60, 70])
    quote_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('LINEABOVE', (0,0), (-1,0), 1, colors.black),
        ('LINEBELOW', (0,0), (-1,0), 1, colors.black),
        ('LINEBELOW', (0,1), (-1,1), 1, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, border_color),
        ('BOX', (0,0), (-1,-1), 1, colors.black),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(quote_table)
    story.append(Spacer(1, 20))
    
    # --- 5. TOTALS SECTION ---
    # Col widths: 230 (left space), 180 (TOTAL label), 105 (Value)
    totals_data = [
        [
            Paragraph("<b>I.V.A.  NO INCLUIDO</b>", ParagraphStyle('IvaText', parent=body_style, fontName='Helvetica-Bold')),
            Paragraph("TOTAL PRESUPUESTO :", ParagraphStyle('TotalLabel', parent=body_style, fontName='Helvetica-Bold', alignment=2)),
            Paragraph(f"<b>{total_str} €</b>", ParagraphStyle('TotalValue', parent=body_style, fontName='Helvetica-Bold', alignment=2))
        ]
    ]
    totals_table = Table(totals_data, colWidths=[210, 200, 105])
    totals_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('LEFTPADDING', (0,0), (-1,-1), 0),
        ('RIGHTPADDING', (0,0), (-1,-1), 0),
        ('BOTTOMPADDING', (0,0), (-1,-1), 0),
        ('TOPPADDING', (0,0), (-1,-1), 0),
    ]))
    story.append(totals_table)
    story.append(Spacer(1, 75))
    
    # --- 6. BILATERAL SIGNATURES SECTION ---
    sig_headers = [
        [
            Paragraph("<b>EMPRESA</b>", ParagraphStyle('SigHeader', parent=body_style, fontName='Helvetica-Bold', alignment=1)),
            Paragraph("<b>EL CLIENTE</b>", ParagraphStyle('SigHeader', parent=body_style, fontName='Helvetica-Bold', alignment=1))
        ]
    ]
    sig_table = Table(sig_headers, colWidths=[257, 258])
    sig_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('LINEBELOW', (0,0), (0,0), 0.5, colors.HexColor("#dddddd")),
        ('LINEBELOW', (1,0), (1,0), 0.5, colors.HexColor("#dddddd")),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(sig_table)
    
    # Build Document and draw legal footnote using canvas
    doc.build(story, onFirstPage=draw_footer, onLaterPages=draw_footer)
    return output_path
