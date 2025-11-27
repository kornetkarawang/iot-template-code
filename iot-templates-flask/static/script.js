document.addEventListener('DOMContentLoaded', () => {
    const esp32TemplatesDiv = document.getElementById('esp32-templates');
    const arduinoTemplatesDiv = document.getElementById('arduino-templates');
    const addTemplateForm = document.getElementById('addTemplateForm');
    const messageParagraph = document.getElementById('message');

    // Fungsi untuk memuat dan menampilkan template (hanya untuk halaman utama)
    async function loadAndDisplayTemplates() {
        if (!esp32TemplatesDiv || !arduinoTemplatesDiv) {
            // Jika elemen tidak ada, berarti kita tidak di halaman utama
            return;
        }

        try {
            const response = await fetch('/api/templates');
            const data = await response.json();

            esp32TemplatesDiv.innerHTML = ''; // Bersihkan konten sebelumnya
            arduinoTemplatesDiv.innerHTML = ''; // Bersihkan konten sebelumnya

            // Helper function to create and append template items
            const createTemplateItem = (template, platform) => {
                const templateItem = document.createElement('div');
                templateItem.classList.add('template-item');
                templateItem.innerHTML = `
                    <h3>${template.title}</h3>
                    <div class="template-actions">
                        <button class="toggle-code-btn">Tampilkan Kode</button>
                        <button class="copy-code-btn">Salin Kode</button> <!-- Tombol Salin Kode baru -->
                    </div>
                    <pre class="code-block hidden"><code class="language-cpp">${template.code}</code></pre>
                    <button class="delete-btn" data-platform="${platform}" data-id="${template.id}">Hapus</button>
                `;

                // Tambahkan event listener untuk tombol toggle
                const toggleButton = templateItem.querySelector('.toggle-code-btn');
                const codeBlock = templateItem.querySelector('.code-block');

                toggleButton.addEventListener('click', () => {
                    codeBlock.classList.toggle('hidden');
                    toggleButton.textContent = codeBlock.classList.contains('hidden') ? 'Tampilkan Kode' : 'Sembunyikan Kode';
                });

                // Tambahkan event listener untuk tombol salin
                const copyButton = templateItem.querySelector('.copy-code-btn');
                copyButton.addEventListener('click', () => {
                    const codeToCopy = template.code;
                    navigator.clipboard.writeText(codeToCopy)
                        .then(() => {
                            alert('Kode berhasil disalin!');
                        })
                        .catch(err => {
                            console.error('Gagal menyalin kode:', err);
                            alert('Gagal menyalin kode. Pastikan browser Anda mendukung Clipboard API atau salin secara manual.');
                        });
                });

                return templateItem;
            };

            data.esp32.forEach(template => {
                esp32TemplatesDiv.appendChild(createTemplateItem(template, 'esp32'));
            });

            data.arduino.forEach(template => {
                arduinoTemplatesDiv.appendChild(createTemplateItem(template, 'arduino'));
            });

            // Setelah semua template dimuat, panggil Prism.js untuk syntax highlighting
            Prism.highlightAll();

            // Tambahkan event listener untuk tombol hapus setelah template dimuat
            document.querySelectorAll('.delete-btn').forEach(button => {
                button.addEventListener('click', async (event) => {
                    const platform = event.target.dataset.platform;
                    const id = event.target.dataset.id;
                    if (confirm(`Apakah Anda yakin ingin menghapus template "${platform} - ${id}"?`)) {
                        await deleteTemplate(platform, id);
                    }
                });
            });

        } catch (error) {
            console.error('Error fetching templates:', error);
            esp32TemplatesDiv.innerHTML = '<p>Gagal memuat template ESP32.</p>';
            arduinoTemplatesDiv.innerHTML = '<p>Gagal memuat template Arduino.</p>';
        }
    }

    // Fungsi untuk menghapus template
    async function deleteTemplate(platform, id) {
        try {
            const response = await fetch(`/api/templates/${platform}/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message);
                loadAndDisplayTemplates(); // Muat ulang template setelah penghapusan
            } else {
                alert(`Error: ${result.error || 'Gagal menghapus template'}`);
            }
        } catch (error) {
            console.error('Error deleting template:', error);
            alert('Terjadi kesalahan saat menghapus template.');
        }
    }

    // Tangani submit form untuk menambah template baru (hanya untuk halaman tambah template)
    if (addTemplateForm) {
        addTemplateForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const platform = document.getElementById('platform').value;
            const title = document.getElementById('title').value;
            const code = document.getElementById('code').value;

            try {
                const response = await fetch('/api/templates', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ platform, title, code })
                });

                const result = await response.json();

                if (response.ok) {
                    messageParagraph.textContent = result.message;
                    messageParagraph.style.color = 'green';
                    addTemplateForm.reset(); // Bersihkan form
                    // Opsional: Arahkan pengguna kembali ke halaman utama setelah penambahan
                    // setTimeout(() => window.location.href = '/', 1500);
                } else {
                    messageParagraph.textContent = `Error: ${result.error || 'Gagal menambah template'}`;
                    messageParagraph.style.color = 'red';
                }
            } catch (error) {
                console.error('Error adding template:', error);
                messageParagraph.textContent = 'Terjadi kesalahan saat menambah template.';
                messageParagraph.style.color = 'red';
            }
        });
    }

    // Panggil fungsi pemuatan template hanya jika elemen-elemennya ada (di halaman utama)
    if (esp32TemplatesDiv && arduinoTemplatesDiv) {
        loadAndDisplayTemplates();
    }
});

// Anda bisa menambahkan interaktivitas di sini, misalnya:
// - Menyalin kode ke clipboard
// - Filter template
// - Toggle detail template