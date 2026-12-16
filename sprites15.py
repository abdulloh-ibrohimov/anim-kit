# Procedural fog texture (tileable) used by render15.fog(). Cached to fog_cache.npz.
import numpy as np, os, cairo
from PIL import Image, ImageFilter, ImageDraw
D = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(D, "fog_cache.npz")
SPH = 1600  # sprite pixel height

KR_ARM = [(0.645, 0.37), (0.80, 0.355), (1.0, 0.40), (1.0, 0.66), (0.80, 0.66), (0.70, 0.58), (0.635, 0.50)]

def _load(fn, grade):
    im = Image.open(os.path.join(D, "dl_fight", fn)).convert("RGBA")
    w = round(im.width*SPH/im.height); im = im.resize((w, SPH), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)/255
    rgb, A = a[..., :3]*np.array(grade, np.float32), a[..., 3]
    return rgb, A

def _rim(A, d, col1, col2):
    H, W = A.shape
    # neighbour toward light (up-right) transparent -> lit edge
    sh = np.zeros_like(A); sh[d:, :W-d] = A[:H-d, d:]
    e1 = A*(1 - sh)
    sh2 = np.zeros_like(A); sh2[:, d:] = A[:, :W-d]          # light from the left
    e2 = A*(1 - sh2)
    def blur(x, r):
        return np.asarray(Image.fromarray((x*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
    e1 = blur(e1, 3)*A; e2 = blur(e2, 3)*A
    return e1[..., None]*np.array(col1, np.float32) + e2[..., None]*np.array(col2, np.float32)

def _bgra(rgb, A):
    out = np.zeros(A.shape + (4,), np.uint8)
    pm = np.clip(rgb, 0, 1)*A[..., None] if rgb.ndim == 3 else rgb
    out[..., 0] = (np.clip(pm[..., 2], 0, 1)*255).astype(np.uint8)
    out[..., 1] = (np.clip(pm[..., 1], 0, 1)*255).astype(np.uint8)
    out[..., 2] = (np.clip(pm[..., 0], 0, 1)*255).astype(np.uint8)
    out[..., 3] = (np.clip(A, 0, 1)*255).astype(np.uint8)
    return out

def build():
    res = {}
    # tileable fog (FFT filtered noise)
    rng = np.random.default_rng(5)
    n = rng.normal(size=(512, 1024))
    fy = np.fft.fftfreq(512)[:, None]; fx = np.fft.fftfreq(1024)[None, :]
    f = np.sqrt((fx*2.6)**2 + fy**2) + 1e-4
    fog = np.real(np.fft.ifft2(np.fft.fft2(n)*np.exp(-(f/0.012)**1.2)))
    fog = (fog - fog.min())/(fog.max() - fog.min())
    fog = np.clip((fog - 0.35)*1.9, 0, 1)**1.3
    res["fog"] = _bgra(np.ones((512, 1024, 3), np.float32)*np.array([0.82, 0.84, 1.0], np.float32), fog*0.9)
    np.savez(CACHE, **res)

_S = {}
_KEEP = []
def get(name):
    if not _S:
        if not os.path.exists(CACHE): build()
        z = np.load(CACHE)
        for k in z.files:
            arr = np.ascontiguousarray(z[k]); _KEEP.append(arr)
            h, w = arr.shape[:2]
            _S[k] = cairo.ImageSurface.create_for_data(arr, cairo.FORMAT_ARGB32, w, h, w*4)
    return _S[name]

if __name__ == "__main__":
    build(); print("ok")
