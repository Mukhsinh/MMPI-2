"""
Script untuk mengekstrak mapping lengkap pertanyaan 370-567 dari Excel MMPI-2
Termasuk: teks pertanyaan, keyed_direction, dan mapping skala
"""
import pandas as pd
import json
import re

# Teks pertanyaan 370-567 dari file Word
QUESTIONS_TEXT = {
    370: "Aku menyukai pesta dan pertemuan sosial.",
    371: "Aku sering berharap menjadi lawan jenis.",
    372: "Aku tidak mudah marah.",
    373: "Aku tidak pernah membicarakan keburukan yang telah kulakukan.",
    374: "Kebanyakan orang menggunakan cara-cara yang agak tidak adil untuk maju dalam kehidupan.",
    375: "Aku merasa gugup bila orang menanyakan pertanyaan pribadi kepadaku.",
    376: "Aku merasa seolah-olah aku tidak dapat merencanakan masa depanku sendiri.",
    377: "Aku tidak puas dengan keadaanku sekarang.",
    378: "Aku marah kalau teman-teman atau keluargaku memberi nasihat kepadaku tentang bagaimana menjalani hidupku.",
    379: "Aku sering dipukul ketika aku masih kecil.",
    380: "Aku merasa tidak nyaman jika dipuji orang.",
    381: "Aku tidak suka mendengar orang berpendapat tentang kehidupan.",
    382: "Aku sering kali mempunyai perselisihan yang mendalam dengan orang-orang yang dekat denganku.",
    383: "Ketika keadaan menjadi sangat buruk, aku tahu aku dapat mengandalkan bantuan keluargaku.",
    384: "Ketika aku masih kecil aku suka bermain \"rumah\".",
    385: "Api tidak membuatku takut.",
    386: "Kadang-kadang aku menjauhkan diri dari seseorang karena aku takut melakukan atau mengatakan sesuatu yang nantinya akan kusesali.",
    387: "Hanya ketika aku minum barulah aku dapat mengungkapkan perasaanku yang sebenarnya.",
    388: "Jarang sekali aku mengalami saat-saat putus asa dan patah semangat.",
    389: "Aku sering diberitahu bahwa aku mempunyai sifat pemarah.",
    390: "Aku harap aku bisa melupakan hal-hal yang telah kukatakan yang mungkin menyakiti perasaan orang lain.",
    391: "Aku merasa tidak mampu menceritakan semua hal tentang diriku kepada siapa pun.",
    392: "Salah satu hal yang paling aku takuti adalah kilat.",
    393: "Aku suka membuat orang lain tertarik dengan apa yang akan kulakukan.",
    394: "Seringkali dalam proyek-proyekku aku menemui begitu banyak kesulitan sehingga aku harus meninggalkannya.",
    395: "Aku takut sendirian dalam kegelapan.",
    396: "Kadang-kadang aku merasa sangat bersalah karena tidak dimengerti ketika aku berusaha mencegah seseorang melakukan kesalahan.",
    397: "Badai angin yang sangat kencang membuatku takut.",
    398: "Aku sering meminta nasihat orang lain.",
    399: "Masa depan terlalu tidak pasti bagi seseorang untuk membuat rencana-rencana penting.",
    400: "Seringkali, meskipun segala sesuatunya berjalan baik bagiku, aku merasa tidak ada yang penting bagiku.",
    401: "Aku tidak takut air.",
    402: "Seringkali kita harus \"santai saja\" sebelum mengambil keputusan.",
    403: "Orang sering salah menafsirkan maksudku ketika aku mencoba mengoreksi atau menolong mereka.",
    404: "Aku tidak mempunyai kesulitan dalam menelan.",
    405: "Aku biasanya seorang yang tenang dan tidak mudah marah.",
    406: "Saya sangat ingin mengalahkan \"bajingan\" dengan senjata yang sama.",
    407: "Aku pantas menerima hukuman berat atas dosa-dosaku.",
    408: "Kekecewaan sangat mempengaruhiku sehingga aku tidak bisa menghilangkannya dari pikiranku.",
    409: "Aku merasa terganggu bila seseorang mengawasiku ketika aku bekerja, meskipun aku tahu aku dapat mengerjakannya dengan baik.",
    410: "Sering kali aku merasa sangat terganggu ketika seseorang mencoba untuk \"memotong\" barisan di depanku sehingga aku tidak dapat menahan diri untuk tidak memanggilnya.",
    411: "Kadang-kadang aku berpikir bahwa aku tidak berharga.",
    412: "Pada awal masa remajaku, aku sering \"kabur\" dan tidak masuk kelas.",
    413: "Salah satu atau lebih anggota keluargaku sangat gugup.",
    414: "Kadang-kadang aku harus bersikap kasar kepada orang yang kasar dan tidak pantas.",
    415: "Aku sangat khawatir terhadap kemungkinan kemalangan.",
    416: "Aku punya pendapat politik yang sangat jelas.",
    417: "Aku ingin menjadi seorang pembalap mobil.",
    418: "Adalah benar jika kita menghindari batas-batas hukum agar tidak melanggarnya sepenuhnya.",
    419: "Aku sangat tidak menyukai beberapa orang sehingga dalam hati aku senang ketika mereka menanggung akibat atas perbuatan mereka.",
    420: "Aku gelisah karena harus menunggu.",
    421: "Aku cenderung mendengarkan orang lain ketika mereka memberitahuku bahwa aku tidak melakukan sesuatu dengan benar, meskipun itu adalah sesuatu yang ingin aku lakukan.",
    422: "Ketika aku masih kecil aku sangat menyukai segala sesuatu yang menarik.",
    423: "Aku sering berusaha untuk menang atas orang yang menentangku.",
    424: "Aku merasa terganggu jika orang-orang melihatku di jalan, di bus, di toko, dsb.",
    425: "Laki-laki yang paling banyak merawatku ketika aku masih kecil (ayahku, ayah tiriku, dll.) sangat kaku terhadapku.",
    426: "Saya suka \"bermain gulat\", \"elastis\" (atau stocking) dan lompat tali.",
    427: "Aku belum pernah mendapat penglihatan.",
    428: "Aku telah beberapa kali mengubah cara berpikirku mengenai pekerjaanku.",
    429: "Aku tidak pernah meminum obat-obatan atau obat tidur, kecuali diperintahkan oleh dokter.",
    430: "Aku sering mengeluh karena mempunyai sifat pemarah atau pemarah.",
    431: "Di sekolah, para guru mengeluhkan kelakuan burukku.",
    432: "Aku terpesona oleh api.",
    433: "Ketika aku berada dalam situasi sulit, aku hanya mengatakan sebagian kebenaran yang mungkin tidak akan merugikanku.",
    434: "Jika aku mendapati diriku dalam kesulitan bersama beberapa teman yang sama bersalahnya denganku, aku lebih memilih menyalahkan diriku sendiri daripada mengkhianati mereka.",
    435: "Aku sering takut pada kegelapan.",
    436: "Laki-laki bersama perempuan biasanya memikirkan hal-hal yang berhubungan dengan seks.",
    437: "Biasanya aku tiba-tiba menunjukkan kesalahan-kesalahan mereka kepada orang-orang yang ingin aku perbaiki atau perbaiki.",
    438: "Pikiran akan gempa bumi membuatku takut.",
    439: "Aku dengan cepat menjadi yakin sepenuhnya akan gagasan yang bagus.",
    440: "Biasanya aku mengerjakan segala sesuatunya sendiri, daripada mencari seseorang yang memberitahuku bagaimana melakukannya.",
    441: "Aku takut berada di tempat yang sempit dan tertutup.",
    442: "Harus kuakui, kadang-kadang aku terlalu khawatir terhadap sesuatu yang tidak penting.",
    443: "Aku tidak berusaha menyembunyikan rasa kasihan yang ditimbulkan seseorang kepadaku.",
    444: "Aku adalah orang yang sangat tegang.",
    445: "Saya sering melihat atasan-atasan yang tampaknya mengatur segala sesuatunya sedemikian rupa sehingga merekalah yang mendapat pengakuan atas pekerjaan baik mereka, dan malah menyalahkan bawahannya atas kesalahan mereka.",
    446: "Kadang-kadang sulit bagiku untuk membela hak-hakku, karena aku seorang yang pemalu dan pasif.",
    447: "Kotoran membuatku takut atau jijik.",
    448: "Aku menjalani kehidupan impian, yang tidak kukatakan kepada siapa pun.",
    449: "Beberapa kerabatku mempunyai sifat yang sangat buruk.",
    450: "Aku tidak bisa melakukan apa pun dengan baik.",
    451: "Aku sering merasa bersalah karena aku berpura-pura menyesal lebih besar daripada yang sesungguhnya aku rasakan.",
    452: "Biasanya aku dengan tegas mempertahankan pendapatku sendiri.",
    453: "Aku tidak takut pada laba-laba.",
    454: "Aku tidak mempunyai harapan akan masa depanku.",
    455: "Keluarga dan kerabat terdekatku rukun.",
    456: "Aku ingin memakai pakaian yang mahal.",
    457: "Orang dapat dengan mudah mengubah pikiranku, bahkan dalam hal-hal yang menurutku aku mempunyai pendapat yang kuat.",
    458: "Hewan-hewan tertentu membuatku gelisah.",
    459: "Aku mampu menahan rasa sakit sama seperti orang lain.",
    460: "Beberapa kali aku menjadi orang terakhir yang menyerah ketika mencoba melakukan sesuatu.",
    461: "Suasana hati aku jadi jelek kalau ada orang yang mendesak aku.",
    462: "Aku tidak takut pada tikus.",
    463: "Beberapa kali dalam seminggu aku merasa seolah-olah sesuatu yang buruk akan terjadi.",
    464: "Aku sering merasa lelah.",
    465: "Aku suka memperbaiki kunci pintu.",
    466: "Kadang-kadang aku yakin orang lain mengetahui apa yang kupikirkan.",
    467: "Aku suka membaca topik-topik ilmiah.",
    468: "Aku takut sendirian di tempat yang luas dan terbuka.",
    469: "Kadang-kadang aku merasa seperti berada di ambang gangguan saraf.",
    470: "Banyak orang yang bersalah karena pelanggaran seksual.",
    471: "Aku sering merasa takut pada malam hari.",
    472: "Aku sangat terganggu karena lupa di mana aku meletakkan barang-barang.",
    473: "Orang yang paling aku kasihi dan kagumi ketika aku masih kecil adalah seorang perempuan (ibu, saudara perempuan, bibi atau perempuan lain).",
    474: "Aku lebih menyukai cerita petualangan daripada cerita romantis.",
    475: "Aku sering merasa bingung dan lupa apa yang ingin kukatakan.",
    476: "Aku sangat kikuk dan kurang terampil.",
    477: "Aku sangat menyukai olah raga kasar (seperti rugby atau sepak bola).",
    478: "Aku benci seluruh keluargaku.",
    479: "Ada yang menganggap sulit mengenal aku.",
    480: "Aku menghabiskan sebagian besar waktu luangku sendirian.",
    481: "Bila seseorang melakukan sesuatu yang menggangguku, aku memberitahukannya.",
    482: "Aku sering kesulitan memutuskan apa yang harus kulakukan.",
    483: "Orang tidak menganggapku menarik.",
    484: "Orang-orang tidak begitu baik kepadaku.",
    485: "Aku sering merasa bahwa diriku tidak sebaik orang lain.",
    486: "Aku sangat keras kepala (keras kepala, ngotot).",
    487: "Aku menikmati penggunaan narkoba.",
    488: "Penyakit jiwa adalah tanda kelemahan.",
    489: "Aku mempunyai masalah dengan narkoba atau alkohol.",
    490: "Hantu atau makhluk halus dapat mempengaruhi manusia untuk kebaikan atau kejahatan.",
    491: "Aku merasa tidak mampu ketika harus mengambil keputusan penting.",
    492: "Aku selalu berusaha bersikap baik meskipun orang lain tampak marah atau mengkritik.",
    493: "Bila aku mempunyai masalah, aku lebih mudah membicarakannya dengan seseorang.",
    494: "Tujuan-tujuan terpenting dalam hidupku berada dalam jangkauanku.",
    495: "Menurutku, orang harus menyimpan masalah pribadinya untuk dirinya sendiri.",
    496: "Saat ini aku tidak merasakan banyak tekanan dan stres.",
    497: "Aku sangat terganggu memikirkan bagaimana membuat perubahan dalam hidupku.",
    498: "Masalah terbesarku disebabkan oleh kelakuan orang terdekatku.",
    499: "Aku benci pergi ke dokter, meskipun aku sakit.",
    500: "Walaupun aku tidak bahagia dengan hidupku, tidak ada yang bisa kulakukan untuk mengubahnya.",
    501: "Seringkali lebih bermanfaat membicarakan masalah dan kekhawatiran dengan seseorang daripada meminum obat pereda nyeri dan obat-obatan.",
    502: "Aku mempunyai beberapa kebiasaan yang sangat menyakitku.",
    503: "Kalau ada masalah yang perlu diselesaikan, aku biasanya membiarkan orang lain mengurusnya.",
    504: "Aku menyadari bahwa aku mempunyai beberapa kekurangan yang tidak dapat aku ubah.",
    505: "Aku begitu lelah dengan apa yang harus kulakukan setiap hari sehingga aku merasa ingin melepaskan segalanya.",
    506: "Akhir-akhir ini aku berpikir untuk bunuh diri.",
    507: "Aku sering merasa sangat jengkel jika ada yang mengganggu pekerjaanku.",
    508: "Aku sering merasa bisa membaca pikiran orang lain.",
    509: "Aku gugup karena harus mengambil keputusan-keputusan penting.",
    510: "Mereka memberitahuku bahwa aku makan terlalu cepat.",
    511: "Sekali seminggu, atau lebih sering, aku biasanya mabuk atau mabuk.",
    512: "Aku telah mengalami kehilangan yang sangat besar dalam hidupku yang tidak dapat aku atasi.",
    513: "Kadang-kadang aku menjadi sangat marah dan kesal sehingga aku tidak tahu apa yang terjadi padaku.",
    514: "Ketika seseorang memintaku melakukan sesuatu, sulit bagiku untuk mengatakan tidak.",
    515: "Aku tidak pernah merasa lebih bahagia daripada saat aku sendirian.",
    516: "Hidupku hampa dan tiada makna.",
    517: "Aku mengalami kesulitan untuk tetap bekerja.",
    518: "Aku telah melakukan beberapa kesalahan serius dalam hidupku.",
    519: "Aku marah pada diriku sendiri jika aku menyerah pada orang lain.",
    520: "Akhir-akhir ini aku banyak berpikir untuk bunuh diri.",
    521: "Aku senang mengambil keputusan dan memberikan pekerjaan kepada orang lain.",
    522: "Sekalipun aku merindukan keluargaku, aku tahu bahwa akan selalu ada seseorang yang menjagaku.",
    523: "Sangat menggangguku jika harus mengantri di bioskop, restoran, atau acara olah raga.",
    524: "Tak seorang pun tahu, tapi aku pernah mencoba bunuh diri.",
    525: "Segala sesuatu terjadi terlalu cepat di sekitarku.",
    526: "Aku tahu bahwa aku adalah beban bagi orang lain.",
    527: "Setelah hari yang buruk, aku biasanya perlu minum sedikit alkohol untuk bersantai.",
    528: "Banyak masalah yang aku alami disebabkan oleh nasib buruk.",
    529: "Kadang-kadang aku merasa tak bisa berhenti bicara.",
    530: "Kadang-kadang aku dengan sengaja melukai atau melukai diriku sendiri tanpa mengetahui sebabnya.",
    531: "Aku bekerja berjam-jam, meskipun pekerjaanku tidak memerlukannya.",
    532: "Biasanya aku merasa lebih baik setelah banyak menangis.",
    533: "Aku lupa di mana aku meninggalkan barang-barangku.",
    534: "Jika aku dapat memulai hidupku kembali, aku tidak akan banyak mengubahnya.",
    535: "Aku sangat merasa terganggu jika orang yang aku andalkan dalam suatu pekerjaan tidak mengerjakan tugasnya tepat waktu.",
    536: "Jika aku marah, aku yakin kepalaku akan sakit.",
    537: "Aku suka bernegosiasi dalam situasi sulit.",
    538: "Kebanyakan suami kadang-kadang tidak setia kepada istrinya.",
    539: "Akhir-akhir ini aku kehilangan minat untuk memecahkan masalah-masalahku sendiri.",
    540: "Ketika berada di bawah pengaruh alkohol, aku menjadi marah dan menghancurkan perabotan atau peralatan rumah tangga.",
    541: "Aku bekerja lebih baik bila aku mempunyai tenggat waktu tetap yang harus dipenuhi.",
    542: "Aku begitu marah pada seseorang sampai-sampai aku hampir meledak.",
    543: "Terkadang pikiran-pikiran buruk mengenai keluargaku datang kepadaku.",
    544: "Orang-orang memberitahuku bahwa aku punya masalah dengan alkohol, tapi aku tidak sependapat.",
    545: "Waktuku untuk melakukan sesuatu selalu sangat sedikit.",
    546: "Akhir-akhir ini pikiranku semakin berkisar pada kematian dan kehidupan di akhirat.",
    547: "Aku sering menyimpan dan mengawetkan barang-barang yang mungkin tidak akan pernah kupakai.",
    548: "Kadang-kadang aku menjadi sangat marah terhadap seseorang sehingga aku menyakitinya.",
    549: "Akhir-akhir ini aku merasa seolah-olah aku sedang dievaluasi dalam segala hal yang kulakukan.",
    550: "Saat ini hubunganku dengan sanak saudaraku sangat sedikit.",
    551: "Kadang-kadang aku sepertinya mendengar pikiranku sendiri.",
    552: "Ketika aku sedih, mengunjungi teman-temanku selalu berhasil mengeluarkanku dari keadaan itu.",
    553: "Banyak hal yang terjadi padaku sekarang sepertinya pernah terjadi padaku sebelumnya.",
    554: "Bila keadaan menjadi sulit bagiku, hal itu membuatku ingin melepaskan segalanya.",
    555: "Aku tidak dapat memasuki ruangan gelap sendirian, bahkan di rumahku sendiri.",
    556: "Aku cukup khawatir mengenai uang.",
    557: "Laki-laki harus menjadi kepala keluarga.",
    558: "Satu-satunya tempat di mana aku merasa tenang adalah di rumahku sendiri.",
    559: "Orang-orang yang bekerja bersamaku tidak memahami permasalahanku.",
    560: "Aku puas dengan jumlah uang yang kudapat.",
    561: "Aku biasanya mempunyai tenaga yang cukup untuk melakukan pekerjaanku.",
    562: "Sulit bagiku menerima pujian.",
    563: "Dalam sebagian besar pernikahan, salah satu atau kedua pasangan tidak bahagia.",
    564: "Aku hampir tidak pernah kehilangan kendali atas diriku sendiri.",
    565: "Akhir-akhir ini aku harus berusaha keras mengingat apa yang dikatakan orang kepadaku.",
    566: "Kalau aku sedih atau sedih, biasanya aku tidak bisa melakukan pekerjaanku dengan baik.",
    567: "Kebanyakan pasangan suami istri tidak menunjukkan kasih sayang satu sama lain."
}

def extract_scale_mapping_from_excel():
    """Ekstrak mapping skala dari Excel"""
    
    excel_file = 'materi MMPI2/MMPI-2-Software Skoring.xlsx'
    
    print("Membaca file Excel untuk mapping skala...")
    
    # Coba baca sheet yang berbeda untuk menemukan mapping skala
    xl_file = pd.ExcelFile(excel_file)
    
    # Analisis setiap sheet
    for sheet_name in xl_file.sheet_names:
        print(f"\n=== Analisis sheet: {sheet_name} ===")
        df = pd.read_excel(excel_file, sheet_name=sheet_name)
        
        # Cari kolom yang mungkin berisi nama skala
        scale_cols = [col for col in df.columns if any(scale in str(col).upper() for scale in ['HS', 'D', 'HY', 'PD', 'MF', 'PA', 'PT', 'SC', 'MA', 'SI', 'F', 'FB', 'FP', 'L', 'K', 'S'])]
        
        if scale_cols:
            print(f"Kolom skala yang ditemukan: {scale_cols}")
            print(f"Sample data:")
            print(df[scale_cols].head(10))

def main():
    print("="*80)
    print("EKSTRAKSI MAPPING PERTANYAAN 370-567 MMPI-2")
    print("="*80)
    
    # Simpan teks pertanyaan
    questions_with_text = []
    for num in range(370, 568):
        if num in QUESTIONS_TEXT:
            questions_with_text.append({
                'number': num,
                'text': QUESTIONS_TEXT[num]
            })
    
    print(f"\nTotal pertanyaan dengan teks: {len(questions_with_text)}")
    print(f"Sample pertanyaan 370-375:")
    for q in questions_with_text[:6]:
        print(f"  {q['number']}: {q['text'][:60]}...")
    
    # Simpan ke file
    with open('questions_370_567_with_text.json', 'w', encoding='utf-8') as f:
        json.dump(questions_with_text, f, indent=2, ensure_ascii=False)
    
    print(f"\nTeks pertanyaan disimpan ke: questions_370_567_with_text.json")
    
    # Ekstrak mapping skala dari Excel
    extract_scale_mapping_from_excel()

if __name__ == "__main__":
    main()
