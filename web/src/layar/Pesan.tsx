// Layar satu pesan di tengah wallpaper (menyambung, galat, menunggu).
export function LayarPesan({ judul, teks }: { judul: string; teks: string }) {
  return (
    <div className="layar-tengah wallpaper">
      <div className="kartu kartu-tengah">
        <div className="merek">Briktru Play!</div>
        <h1>{judul}</h1>
        <p className="redup">{teks}</p>
      </div>
    </div>
  );
}
