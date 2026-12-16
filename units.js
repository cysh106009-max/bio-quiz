/* 蔡任圃老師（臺北市立第一女子高中）教學影片連結，依題庫單元對應。
   連結來源：老師的教學網頁 https://sites.google.com/msa.hinet.net/captain0321/index 與其教學網誌。
   影片由老師本人公開提供；內容與連結以原網站為準，若失效請至「教學影片總覽」尋找。 */
const TSAI_SITE = 'https://sites.google.com/msa.hinet.net/captain0321/';
const TSAI_COURSE = n => TSAI_SITE + '高中生物課程選單/0' + n;
const TSAI_YT = id => 'https://www.youtube.com/playlist?list=' + id;
const TSAI_BLOG = slug => 'https://captainbiologyclass.blogspot.com/2020/12/' + slug + '.html';
const TSAI_NEURO = 'https://captainbiologyclass.blogspot.com/2022/04/blog-post.html';

const TSAI_GENERAL = [
  ['教學影片總覽（選修生物一～四、必修）', TSAI_SITE + 'index'],
  ['歷屆大考題解析影片＋考前複習', TSAI_COURSE(6)],
  ['【任圃講科普】播放清單', TSAI_YT('PLMKpzRD9MkkZ5_56iP_-VAaoAgIR6BOon')]
];

const UNITS = [
  { id: 'cell', title: '細胞構造與物質運輸', q: [3, 6, 7, 8, 9], links: [
    ['選修生物(一) 第一章 細胞的特性｜播放清單', TSAI_YT('PLMKpzRD9MkkbjLY3CBCPxASSREpulxzhW')],
    ['學理解碼｜選修 第一章 生命的特性', TSAI_BLOG('blog-post_20')]] },
  { id: 'metab', title: '代謝、酵素與共生起源', q: [11, 12], links: [
    ['選修生物(一) 第二章 細胞的代謝與能量｜播放清單', TSAI_YT('PLMKpzRD9MkkbmsvhWuum8zuNHWuDg6MyZ')],
    ['選修生物(二) 第一章 生命的起源與演化｜播放清單', TSAI_YT('PLMKpzRD9Mkkb367DsqTJ6B25lV9sIsTre')]] },
  { id: 'genetics', title: '遺傳與染色體', q: [31, 33, 34, 35], links: [
    ['選修生物(一) 第三章 從染色體到DNA｜播放清單', TSAI_YT('PLMKpzRD9Mkkbp7hpP7K9AL9exur1QoHNu')],
    ['學理解碼｜選修 第十一章 遺傳', TSAI_BLOG('blog-post_70')]] },
  { id: 'dna', title: 'DNA、基因體與生物科技', q: [10, 32, 36, 37, 38, 39, 40], links: [
    ['選修生物(一) 第四章 DNA與生物科技｜播放清單', TSAI_YT('PLMKpzRD9Mkkbj5mRMD4XaDUb8G5j8l31b')],
    ['【任圃講科普】播放清單（含定序、CRISPR）', TSAI_YT('PLMKpzRD9MkkZ5_56iP_-VAaoAgIR6BOon')]] },
  { id: 'plant', title: '植物的構造、生理與生殖', q: [13, 14, 15, 16, 17, 18, 19, 20], links: [
    ['選修生物(二) 第二章 植物體的形態、構造與功能｜播放清單', TSAI_YT('PLMKpzRD9MkkYQHbaMOVXk3stx7lJESr62')],
    ['選修生物(二) 教學影片頁面', TSAI_COURSE(2)],
    ['學理解碼｜選修 第三章 植物體內物質的運輸', TSAI_BLOG('blog-post_32')],
    ['學理解碼｜選修 第四章 植物的生殖、生長與發育', TSAI_BLOG('blog-post_92')]] },
  { id: 'neuro', title: '神經與肌肉', q: [21, 22, 24, 27], links: [
    ['選修生物(三) 第四章 神經、內分泌與免疫系統', TSAI_NEURO],
    ['學理解碼｜選修 第九章 動物的神經與內分泌', TSAI_BLOG('blog-post_13')]] },
  { id: 'endo', title: '內分泌與激素', q: [1, 29, 30], links: [
    ['學理解碼｜選修 第九章 動物的神經與內分泌', TSAI_BLOG('blog-post_13')],
    ['選修生物(三) 教學影片頁面', TSAI_COURSE(3)]] },
  { id: 'immune', title: '免疫與傳染病', q: [2, 4, 5, 26, 45], links: [
    ['學理解碼｜選修 第十章 人體的防禦', TSAI_BLOG('blog-post_78')],
    ['選修生物(三) 教學影片頁面', TSAI_COURSE(3)]] },
  { id: 'homeo', title: '排泄、消化與酸鹼恆定', q: [23, 25, 28], links: [
    ['學理解碼｜選修 第八章 動物的排泄', TSAI_BLOG('blog-post_15')],
    ['學理解碼｜選修 第六章 動物的消化與吸收', TSAI_BLOG('blog-post_9')],
    ['學理解碼｜選修 第七章 動物的呼吸', TSAI_BLOG('blog-post_33')]] },
  { id: 'evo', title: '演化與分類', q: [42], links: [
    ['學理解碼｜選修 第十二章 演化', TSAI_BLOG('blog-post_61')],
    ['學理解碼｜選修 第十三章 生物多樣性與保育', TSAI_BLOG('blog-post_8')]] },
  { id: 'eco', title: '生態學', q: [41, 43, 44, 46, 47, 48, 49, 50], links: [
    ['選修生物(四) 教學影片頁面（演化與生態）', TSAI_COURSE(4)],
    ['學理解碼｜基礎生物 第六章 生物與環境', TSAI_BLOG('blog-post_31')],
    ['學理解碼｜選修 第十三章 生物多樣性與保育', TSAI_BLOG('blog-post_8')]] }
];

const UNIT_BY_NUMBER = {};
UNITS.forEach(u => u.q.forEach(n => { UNIT_BY_NUMBER[n] = u; }));
/* 只有內建題庫（_id 為 q-數字）有單元；匯入的題目則顯示教學影片總覽 */
function unitOfQuestion(q) {
  return /^q-\d+$/.test(String(q._id || '')) ? (UNIT_BY_NUMBER[q.number] || null) : null;
}
