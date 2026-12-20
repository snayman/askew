(function (T, W) {
  W.fibres = function () {
    const loader = new T.TextureLoader();
    function load(url) {
      const texture = loader.load(url);
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      texture.anisotropy = 4;
      return texture;
    }
    return {map: load('assets/paper.webp'), bumpMap: load('assets/relief.webp')};
  };
})(window.THREE, window.W = window.W || {});
