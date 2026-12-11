# SAE Audio Devices

The showcase site for SAE Audio Devices, Sergio's workshop that builds valve
guitar amplifiers and speaker cabinets by hand. Visitors look at the work and
get in touch. Nothing is sold through the site.

## Language

**Model** (Modello):
One amplifier or cabinet design that SAE builds, such as Overdrive Special or
2x12. Each Model has its own photos and, its own page.
The Models and their specs are listed in `docs/content.md`.
_Avoid_: Product, item, article

**Model kind** (Tipo):
Whether a Model is an amplifier, a cabinet or an accessory (a unit that works
with an amplifier without being one, such as the Dumblelator). It decides which
menu the Model appears under: accessories are listed with the amplifiers, under
their own label.
_Avoid_: Category, type

**Section**:
One of the two parts of the site that list Models, Amplifiers and Cabinets: a
menu, a section on Home and the Models' pages under it. A Model kind is listed in
exactly one Section.
_Avoid_: Category, menu

**Group**:
The name media files are filed under: a Model's slug, a version of a Model
with its own photos (`bluesmaster`, a version of the Overdrive Special), or
`misc` for photos that belong to no Model.
_Avoid_: Folder, collection, product

**Contact** (Contatti):
The part of Home where a visitor reaches Sergio: phone, WhatsApp, email and the
form that sends a Message. The menu leads to it; it has no page of its own.
_Avoid_: Contact page, Contact section

**Message** (Messaggio):
What a visitor sends Sergio through the form on Contact: name, email, subject
and text. It reaches Sergio by email, labelled in Italian whatever language
the visitor used, and the site keeps no copy.
_Avoid_: Enquiry, lead, ticket
