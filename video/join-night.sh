# joins the night shots and their tune into the finished video, and makes a smaller copy for the phone (run in Git Bash from the project folder)
C=video/_work/clips; O=video/Lucknow-3D-night.mp4
ffmpeg -v error -y -i $C/edit.mp4 -vf "setpts=0.75*PTS,fps=30" -frames:v 180 -c:v libx264 -preset veryfast -crf 13 -threads 4 $C/edit6.mp4
# the closing card also opens the video, already complete in the first frame
ffmpeg -v error -y -ss 3 -i $C/nend.mp4 -frames:v 90 -c:v libx264 -preset veryfast -crf 13 -threads 4 $C/card.mp4
for k in card nopen nlights chaifolk temple lux npizza edit6 pitch nwrang nseat ndrive kafgate kafin bara nclock ekana lulu setu folk wish nend; do echo "file '$k.mp4'"; done > $C/night.txt
ffmpeg -v error -y -f concat -safe 0 -i $C/night.txt -i video/_work/night.wav -filter_complex "[0:v]fade=t=out:st=71.3:d=0.7,format=yuv420p[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map "[v]" -map "[a]" -t 72 -r 30 -c:v h264_nvenc -preset p7 -tune hq -rc vbr -b:v 9M -maxrate 15M -bufsize 30M -multipass fullres -spatial-aq 1 -bf 2 -g 60 -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart $O
ffmpeg -v error -y -i $O -c:v h264_nvenc -preset p7 -tune hq -rc vbr -b:v 2700k -maxrate 4500k -bufsize 9M -multipass fullres -spatial-aq 1 -vf scale=1600:-2 -bf 2 -g 60 -c:a copy -movflags +faststart ${O%.mp4}-phone.mp4
ls -la video/*.mp4
