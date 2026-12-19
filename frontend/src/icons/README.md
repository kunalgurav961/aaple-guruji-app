# Icons library

पाहण्यासाठी: `npm run dev`, मग http://localhost:5173/demo/icons/index.html

Path: `<category>/<set>/<name>`, उदा. `puja/blue-gold/diya.svg`. ॲप जे import करतं तेवढंच build मध्ये जातं.

ॲपमध्ये बदलण्यासाठी `src/shared/ui/icons/sets/` मधली त्या संचाची import ओळ बदला. पूर्ण संच admin ॲपमधूनच बदलतो (माझे खाते → Icons बदला).

| Set | शैली | Source | License |
|---|---|---|---|
| `blue-gold` | A. निळा आणि सोनेरी | [with icons](https://github.com/withevergrow/withicons) Luxe | MIT |
| `soft-3d` | B. रंगीत 3D | with icons Soft 3D | MIT |
| `saffron` | C. भगवा उत्सव | with icons Utsav | MIT |
| `engraved` | D. सोनेरी कोरीव | with icons Engrave | MIT |
| `big-3d` | E. मोठे 3D चित्र | [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) | MIT |
| `gold-line` | F. साधी सोनेरी रेषा | [Phosphor](https://phosphoricons.com), [IconOven](https://iconoven.com/icons) | MIT |

`engraved` आणि `gold-line` एका रंगाचे आहेत (`currentColor`), म्हणून ते SVG component म्हणून वापरा, `<img>` मध्ये नाही.
`music/big-3d/music-notes-gold.webp` हा मूळ काळ्या icon चा सोनेरी केलेला प्रकार आहे.

## 3D models (`3d-models/`)

`panati.glb` आपण स्वतः बनवली आहे (`node scripts/build-panati.mjs`). तिला कोणाचं नाव द्यावं लागत नाही.

बाकी models CC BY 4.0 आहेत: ॲपमध्ये वापरल्यास बनवणाऱ्याचं नाव दाखवावं लागतं. "download बाकी" असलेली Sketchfab वर login करून GLB मध्ये घ्या आणि याच नावाने `3d-models/` मध्ये ठेवा.

| File | काय | स्थिती | Faces | बनवणारे |
|---|---|---|---|---|
| `brass-samai.glb` | पितळी समई | download बाकी | 375,246 | [Shaunak Verlekar](https://sketchfab.com/3d-models/diya-divli-lamp-c1b7a1dc96194b73b9c9af5ac0015add) |
| `golden-samai.glb` | सोनेरी समई | download बाकी | 29,940 | [Kasivelv](https://sketchfab.com/3d-models/golden-lamp-96760a2199794df08062d1d75a733aef) |
| `kerala-samai.glb` | केरळ समई | आहे | 1,950 | [connect2vineeth](https://sketchfab.com/3d-models/kerala-lamp-lowpoly-nilavilakku-08bf16615d7945ac9f457ac6b359f584) |
| `clay-panati-sketchfab.glb` | मातीची पणती (Sketchfab) | download बाकी | 6,026 | [sinuboy072](https://sketchfab.com/3d-models/diwali-diya-627dea0363f042d3b0c906c90e922aec) |
| `three-panati.glb` | तीन पणत्या | download बाकी | 35,162 | [meenuchan](https://sketchfab.com/3d-models/diya-in-blender-2edfab057e5b4d3b86c63c48ca09525d) |
| `five-tier-samai.glb` | पाच थरांची समई | download बाकी | 1,500,000 | [Akhil JM](https://sketchfab.com/3d-models/traditional-indian-brass-oil-lamp-81858880d8fa4ae5a0b491963b685190) |
| `temple-bell.glb` | मंदिराची घंटा | आहे | 3,458 | [Rush At Games](https://sketchfab.com/3d-models/hindu-temple-bell-fd30810e3fa84866b1b4f767c083ea6d) |
| `aarti-thali.glb` | आरतीचं ताट | download बाकी | 9,303 | [Kreeda Dev](https://sketchfab.com/3d-models/pooja-aarti-thali-indian-worship-plate-3d-80d655bc4751404bac1f9300f735c5fe) |
| `shankh.glb` | शंख | download बाकी | 34,489 | [het0](https://sketchfab.com/3d-models/blowing-shankh-b13af7f42b6e441292979930e7a8bfcc) |
