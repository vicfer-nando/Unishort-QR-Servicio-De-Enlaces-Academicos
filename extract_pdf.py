import fitz
doc = fitz.open('APE-007_Design_System_Prototipado_Arquitectura_Frontend-firmado-firmado.pdf')
for i, page in enumerate(doc):
    text = page.get_text()
    print(f'--- PAGE {i+1} ---')
    # Replace problematic characters
    text = text.replace('\u2192', '->').replace('\u2013', '-').replace('\u2014', '--').replace('\u2018', "'").replace('\u2019', "'").replace('\u201c', '"').replace('\u201d', '"')
    print(text)
