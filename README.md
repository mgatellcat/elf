# Ajudants de l'Elf

Activitat de Nadal per a **control amb la mirada** (TD Control, Tobii, etc.) i **pantalla tàctil**. Les alumnes es converteixen en ajudants de l'elf i expliquen amb pictogrames **quina trastada volen fer i a qui**.

Tot és en català, amb pictogrames d'ARASAAC, la paraula en majúscules a sobre de cada imatge i la **clau Fitzgerald**.

## Com s'hi juga

1. **Vídeo de l'elf.** L'elf de l'aula fa trastades de nit: paper de vàter a la taquilla, un dibuix a la taula i un missatge de broma a la pissarra. Després nomena les dues nenes ajudants de l'elf.
2. **Qui vols ser avui?** L'alumna tria el seu avatar: il·lustracions de les dues nenes amb cadira basculant infantil; al vídeo es transformen en ajudants de l'elf, amb roba i barret de Nadal.
3. **La frase, en 4 passos:** A QUI → QUÈ FARÀ L'ELF → QUÈ → ON (o AMB QUÈ).
   > VULL QUE · LA MESTRA · ES TROBI · L'ELF · POSANT · PAPER DE WC · A LA TAQUILLA
4. **Escoltar la frase.** Es llegeix paraula per paraula i després sencera.
5. **Preguntes de l'elf** (QUI, QUÈ, ON i SÍ/NO). Si s'equivoca, rep ajuda visual.
6. **Pantalla final** amb totes les trastades i un **PDF per imprimir**.

## Estil

Còmic pla com les il·lustracions de les nenes: fons de paper, contorns negres gruixuts i colors terracota, verd petroli i blau marí. Les fotos de l'elf porten un contorn negre perquè lliguin amb els dibuixos.

## Persones, verbs i complements

- **A qui:** mestre, mestra, logopeda, fisioterapeuta, infermera, monitora de menjador.
- **Verbs:** posar, pintar, escriure, amagar, embolicar, menjar.
- **Complements:** cada verb té els seus objectes i llocs, perquè la frase sempre tingui sentit.

## Accessibilitat

- **Temps de permanència** configurable (de 0,3 a 5 s), amb un **indicador de progrés** sobre el picto mirat: formatge creixent, cercle creixent o punt creixent, del color que vulgueu.
- **Rodona semitransparent** que mostra on mira l'alumna: en pots triar el color, la mida i la transparència.
- **Tolerància** si la mirada surt un moment, i **espera en canviar de pantalla**.
- Activació **mirant**, amb **clic** o **tocant la pantalla**.
- **Botó DESCANSAR LA MIRADA** a totes les pantalles amb opcions, com al Mira i Brilla: és silenciós, no tapa la pantalla i, mentre està en pausa, només respon aquest botó.
- **Cada pantalla nova pot començar en pausa**, per mirar-ho tot amb calma abans de triar.
- **L'opció que queda sota la mirada en canviar de pantalla no s'activa** fins que la mirada en surt i hi torna.
- **La fletxa del ratolí s'amaga** durant el joc (es veu la rodona de la mirada).

## Veu

Totes les frases porten veu catalana gravada (**Ona**), i la de l'elf té to d'elf. Des de la configuració es pot:

- descarregar la veu Ona al navegador, perquè pugui dir **qualsevol nom**;
- fer servir una veu de l'ordinador.

## Ús

Obriu `index.html` amb Chrome o Edge. Funciona sense internet: les tipografies necessiten internet, però tenen alternativa.

La **Configuració** (botó ⚙, només amb clic) permet:

- posar el nom de les nenes;
- triar les persones i els verbs que surten;
- triar el nombre de preguntes i d'opcions;
- ajustar la mirada i la veu.

Els canvis es desen al navegador.

## Codi font

La carpeta `src/` conté les peces i els scripts de construcció:

| Fitxer | Contingut |
| --- | --- |
| `data.json` | Textos, persones, verbs, objectes, llocs i identificadors dels pictogrames |
| `head.html`, `body.html`, `app1.js`, `app2.js` | Estil, pantalles i lògica |
| `picto.json`, `elf.json` / `elf_ink.json`, `girls.json`, `voice.json` | Pictogrames, fotos de l'elf, il·lustracions de les nenes i àudios ja codificats |
| `gen_audio.py` | Regenera els àudios amb [Piper](https://github.com/rhasspy/piper) i el model `ca_ES-upc_ona-medium` |
| `build.py` | Torna a generar `index.html` |

Per regenerar els àudios, poseu el model `ona.onnx` a `src/`.

## Crèdits i llicències

- Pictogrames: Sergio Palao. Origen: [ARASAAC](https://arasaac.org). Llicència: CC BY-NC-SA. Propietat: Govern d'Aragó.
- Veu: Ona (UPC), model per a Piper.
- [jsPDF](https://github.com/parallax/jsPDF) (llicència MIT) per generar el PDF.
- Fotos de l'elf: aportades per l'escola.
- Il·lustracions de les nenes (amb i sense barret de Nadal): aportades per l'escola.

Ús educatiu i no comercial.
