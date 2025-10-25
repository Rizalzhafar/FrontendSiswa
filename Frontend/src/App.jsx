import { useEffect, useState } from "react";

const API_URL = "http://localhost:3000/api/siswa";

export default function App() {
  const [data, setData] = useState([]);

  // data form
  const [form, setForm] = useState({
    id: "",
    kode_siswa: "",
    nama_siswa: "",
    alamat_siswa: "",
    tgl_siswa: "",
    jurusan_siswa: "",
  });

  // apakah lagi edit?
  const [isEdit, setIsEdit] = useState(false);

  // pesan info/error sederhana
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const res = await fetch(API_URL);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
      setMsg("Gagal ambil data dari server");
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({
      ...f,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm({
      id: "",
      kode_siswa: "",
      nama_siswa: "",
      alamat_siswa: "",
      tgl_siswa: "",
      jurusan_siswa: "",
    });
    setIsEdit(false);
    setMsg("");
  }

  async function handleEdit(id) {
    try {
      const res = await fetch(`${API_URL}/${id}`);
      const json = await res.json();

      let tanggal = json.tgl_siswa || "";
      if (tanggal && tanggal.includes("")) {
        tanggal = tanggal.split("")[0];
      }

      setForm({
        id: json.id ?? "",
        kode_siswa: json.kode_siswa ?? "",
        nama_siswa: json.nama_siswa ?? "",
        alamat_siswa: json.alamat_siswa ?? "",
        tgl_siswa: tanggal,
        jurusan_siswa: json.jurusan_siswa ?? "",
      });

      setIsEdit(true);
      setMsg("");
    } catch (err) {
      console.error(err);
      setMsg("Gagal ambil data siswa");
    }
  }

  async function handleDelete(id) {
    const yakin = window.confirm("Yakin hapus data ini?");
    if (!yakin) return;

    try {
      await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });
      // reload data
      await loadData();
      // kalau kita lagi edit item yang dihapus -> reset
      if (isEdit && form.id === id) {
        resetForm();
      }
      setMsg("Data dihapus");
    } catch (err) {
      console.error(err);
      setMsg("Gagal hapus data");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.kode_siswa.trim() || !form.nama_siswa.trim()) {
      setMsg("kode_siswa dan nama_siswa wajib diisi");
      return;
    }

    const payload = {
      kode_siswa: form.kode_siswa.trim(),
      nama_siswa: form.nama_siswa.trim(),
      alamat_siswa: form.alamat_siswa.trim() || null,
      tgl_siswa: form.tgl_siswa || null, // format yyyy-mm-dd
      jurusan_siswa: form.jurusan_siswa.trim() || null,
    };

    try {
      if (isEdit) {
        // update (PUT)
        await fetch(`${API_URL}/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMsg("Data berhasil diupdate");
      } else {
        // create (POST)
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.status === 409) {
          const errJson = await res.json();
          setMsg(errJson.message || "kode_siswa sudah terdaftar");
          return;
        }

        setMsg("Data berhasil ditambah");
      }

      // selesai simpan, reload table dan clear form
      await loadData();
      resetForm();
    } catch (err) {
      console.error(err);
      setMsg("Gagal simpan data");
    }
  }

  return (
    <div className="container">
      <h1>Data Siswa</h1>

      {/* FORM INPUT */}
      <section className="box">
        <h2>{isEdit ? "Edit Siswa" : "Tambah Siswa"}</h2>

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>
              Kode Siswa <span className="wajib">*</span>
            </label>
            <input
              name="kode_siswa"
              value={form.kode_siswa}
              onChange={handleChange}
              placeholder="12345"
              required
            />
          </div>

          <div className="form-group">
            <label>
              Nama Siswa <span className="wajib">*</span>
            </label>
            <input
              name="nama_siswa"
              value={form.nama_siswa}
              onChange={handleChange}
              placeholder="Nama Lengkap"
              required
            />
          </div>

          <div className="form-group">
            <label>Alamat</label>
            <input
              name="alamat_siswa"
              value={form.alamat_siswa}
              onChange={handleChange}
              placeholder="Alamat siswa"
            />
          </div>

          <div className="form-group">
            <label>Tanggal Lahir</label>
            <input
              type="date"
              name="tgl_siswa"
              value={form.tgl_siswa}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Jurusan</label>
            <input
              name="jurusan_siswa"
              value={form.jurusan_siswa}
              onChange={handleChange}
              placeholder="Node.js..."
            />
          </div>

          <div className="row-btn">
            <button type="submit" className="btn-primary">
              {isEdit ? "Update" : "Simpan"}
            </button>

            {isEdit && (
              <button
                type="button"
                className="btn-secondary"
                onClick={resetForm}
              >
                Batal
              </button>
            )}
          </div>
        </form>

        <p className="note">* wajib diisi: kode_siswa &amp; nama_siswa</p>
        {msg && <p className="msg">{msg}</p>}
      </section>

      {/* TABEL DATA */}
      <section className="box">
        <div className="row-between">
          <h2>Daftar Siswa</h2>
          <button className="btn-secondary" onClick={loadData}>
            Refresh
          </button>
        </div>

        <div className="table-wrapper">
          <table className="tabel">
            <thead>
              <tr>
                <th>ID</th>
                <th>Kode</th>
                <th>Nama</th>
                <th>Alamat</th>
                <th>Tgl Lahir</th>
                <th>Jurusan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center" }}>
                    Belum ada data
                  </td>
                </tr>
              ) : (
                data.map((row) => {
                  // kalau backend masih kirim "2004-03-11T17:00:00.000Z"
                  let tanggal = row.tgl_siswa || "";
                  if (tanggal && tanggal.includes("T")) {
                    tanggal = tanggal.split("T")[0];
                  }

                  return (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.kode_siswa || ""}</td>
                      <td>{row.nama_siswa || ""}</td>
                      <td>{row.alamat_siswa || ""}</td>
                      <td>{tanggal}</td>
                      <td>{row.jurusan_siswa || ""}</td>
                      <td>
                        <button
                          className="btn-small"
                          onClick={() => handleEdit(row.id)}
                        >
                          Edit
                        </button>{" "}
                        <button
                          className="btn-small btn-danger"
                          onClick={() => handleDelete(row.id)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
