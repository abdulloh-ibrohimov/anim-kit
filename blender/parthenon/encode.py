# Encode a PNG frame sequence to H.264 MP4 with Blender's built-in FFmpeg.
# blender -b -P encode.py -- FRAMEDIR OUT.mp4 [fps]
import bpy, sys, os, glob
argv = sys.argv[sys.argv.index("--") + 1:]
src, out = argv[0], argv[1]; fps = int(argv[2]) if len(argv) > 2 else 24
files = sorted(glob.glob(os.path.join(src, "f_*.png")))
bpy.ops.wm.read_factory_settings(use_empty=True)
scn = bpy.context.scene
scn.sequence_editor_create()
seqs = scn.sequence_editor.strips if hasattr(scn.sequence_editor, "strips") else scn.sequence_editor.sequences
s = seqs.new_image("img", files[0], 1, 1)
for f in files[1:]: s.elements.append(os.path.basename(f))
scn.frame_start = 1; scn.frame_end = len(files)
r = scn.render; r.fps = fps; r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = 100
scn.view_settings.view_transform = "Standard"; scn.view_settings.look = "None"; scn.view_settings.exposure = 0
r.image_settings.file_format = "FFMPEG"; r.ffmpeg.format = "MPEG4"; r.ffmpeg.codec = "H264"
r.ffmpeg.constant_rate_factor = "PERC_LOSSLESS"; r.ffmpeg.ffmpeg_preset = "GOOD"; r.ffmpeg.audio_codec = "NONE"
r.filepath = out
bpy.ops.render.render(animation=True)
print("ENCODED", out, len(files))
