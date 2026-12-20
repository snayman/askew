// Chapter palettes for the 3D scene. Needs THREE. Browser: W.ScenePal = { PAL, hex, WARPC, TWC }.
(function (root) {
  const T = root.THREE;
  const hex = (c) => { const k = new T.Color(c); return [k.r, k.g, k.b]; };
  const mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();
  // One palette per chapter: tile faces (top, x-faces, z-faces), glow behind the scene, backdrop (deep top, light bottom); sun, sky and bounce light derive from them.
  const P = (t, l, r, glow, bgDeep, bgLight) => ({ t, l, r, glow, top: bgDeep, bot: mix(bgDeep, bgLight, 0.55), sun: mix('#FFFFFF', '#F2E6CC', 0.5), sky: mix('#C8D8CF', bgLight, 0.5), gnd: mix(bgDeep, r, 0.5) });
  const PAL = {
    1: P('#F1E5CF', '#B5A691', '#62574C', '#EBD5AA', '#060505', '#0E0C0A'),
    2: P('#C7DFCA', '#679A83', '#254E46', '#8ADAC0', '#030B0A', '#0D382D'),
    3: P('#F1CEB0', '#BA7456', '#623931', '#EF996E', '#100C0C', '#42271F'),
    4: P('#DFE3FF', '#919AC8', '#474971', '#B7C7FF', '#07091C', '#282E58'),
    5: P('#FFE1AD', '#C69354', '#674528', '#FFCA76', '#100B05', '#422908'),
    6: P('#EBCAC6', '#A35C68', '#542537', '#FA8492', '#0F040B', '#450D25'),
    7: P('#EEF1F2', '#A2AFBD', '#505D70', '#D6EBFF', '#070B11', '#263442'),
  };
  root.W = root.W || {};
  root.W.ScenePal = { PAL, hex, WARPC: ['#A98BFF', '#D0B6FF'], TWC: 0x5CCFE6 };
})(typeof window !== 'undefined' ? window : globalThis);
