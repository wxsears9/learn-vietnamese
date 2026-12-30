// The 24 days as stops on the railway. The map itself is in data/map.js.
// The photo for each day (in pics/big/), in the order of the days in data/hear.js
window.DAY_PHOTOS={"zero":"cau","hello":"caphe","rescue":"duong2","sweet":"hoasen","food":"bunbo","family-hello":"nha","plans":"mattroi","family-meal":"com","mood":"mua","friends-meet":"cho","family-questions":"cua1","friends-out":"xemay","centre":"hue","phone":"dienthoai","tease":"khi","her-day":"sunset","family-call":"maytinh","replan":"dongho","friends-joke":"xichlo","your-day":"mattrang","family-help":"ot","care":"o","centre-2":"chua","tet-ready":"incense","tet":"mai"};
// Photos there's a big copy of, each with a dark colour taken from it for the panels on top
window.BIG_PHOTOS={"sach":"40301f","but":"2e2c2a","cho":"54331a","cau":"24384a","cauthang":"3b2c20","taxi":"4a3c0c","cua1":"2f3a34","caphe":"3b2314","duong2":"35320f","hoasen":"1d4a22","bunbo":"5a1b0c","nha":"594008","mattroi":"4b2c0d","com":"20283a","mua":"2c2d30","xemay":"16305e","hue":"4b3214","dienthoai":"3b2b23","khi":"3e3121","sunset":"6b2f0f","maytinh":"35312a","dongho":"41260e","xichlo":"17425c","mattrang":"1d1d21","ot":"551614","o":"2d2d2f","chua":"1c3552","incense":"6d0f3b","mai":"4d4a08"};
// Where to centre the big ones when they're cropped tall
window.PHOTO_AT={ot:'88% 60%',hoasen:'56% 50%',xemay:'46% 50%',hue:'30% 50%',nha:'58% 50%',caphe:'50% 62%',sach:'40% 50%',taxi:'40% 50%'};
// The town at each stop, 0 (Bắc Ninh, for day 0) to 24: what's in the photo (pics/stop/<number>.jpg), its name on Wikimedia Commons, who took it, licence. null: no free photo found
window.TOWNS=[
  null,
  ["Turtle Tower, Hà Nội", "Turtle Tower, Hoàn Kiếm lake, Hà Nội capital, Vietnam.jpg", "Minh Phượng (Neweco)", "CC BY-SA 3.0"],
  ["Bầu pagoda, Phủ Lý", "Chùa Bầu - Phủ Lý - panoramio.jpg", "ngocchat1014", "CC BY 3.0"],
  ["Phổ Minh pagoda, Nam Định", "Pho Minh Pagoda during festival - Tháp Phổ Minh mùa lễ hội 001.jpg", "I Love Triệu Đà", "CC BY-SA 4.0"],
  ["Ninh Hải at sunset, Ninh Bình", "Sunset in Ninh Hải, Ninh Binh province, Vietnam, 20240202 1724 5415.jpg", "Jakub Hałun", "CC BY 4.0"],
  ["Citadel of the Hồ dynasty, Thanh Hóa", "Ho dynasty's citadel, Vietnam.jpg", "Loi Nguyen Duc", "CC BY 2.0"],
  ["Old citadel gate, Vinh", "Old citadel Vauban Vinh.jpg", "Andre Hospers", "CC BY 4.0"],
  null,
  ["Boats at Phong Nha, south of Đồng Lê", "Phongnhatourism.jpg", "Genghiskhanviet", "Public domain"],
  ["Tam Tòa church tower, Đồng Hới", "TamToa.jpg", "Toanvungtau", "Public domain"],
  ["Quảng Trị citadel, near Đông Hà", "Thành cổ Quảng Trị 4.jpg", "Bùi Thụy Đào Nguyên", "CC BY-SA 3.0"],
  ["Citadel gate, Huế", "Gate in Imperial City, Huế (III).jpg", "Supanut Arunoprayote", "CC BY 4.0"],
  ["Lăng Cô beach", "Thua Thien Hoi An Bay Estuarium beach.Hue.Ho An.Lang Co Beach (17721).jpg", "Andre Hospers", "CC BY 4.0"],
  ["Dragon Bridge, Đà Nẵng", "Da Nang Dragon Bridge 2020 IMG 4019.jpg", "Kuroczynski", "CC BY-SA 4.0"],
  ["The river at Tam Kỳ", "Sông Tam Kỳ, Quảng Nam.JPG", "Nguyễn Đông Sơn", "CC BY-SA 3.0"],
  ["Quảng Ngãi station", "Quảng Ngãi Railway Station.JPG", "[Tycho]", "CC BY-SA 3.0"],
  null,
  ["Kỳ Co beach, near Diêu Trì", "Ky Co - Nhon Ly - Quy Nhon - Binh Dinh - Viet Nam.jpg", "Boconganh Phan", "Public domain"],
  ["Gành Đá Đĩa, near Tuy Hòa", "Ghenh Da Dia 01.jpg", "Prince Roy", "CC BY 2.0"],
  ["Đại Lãnh beach, near Giã", "Dai Lanh.jpg", "DHN", "CC BY-SA 3.0"],
  ["Nha Trang", "Nha Trang Beach 2.jpg", "Christophe95", "CC BY-SA 4.0"],
  ["Po Klong Garai towers, Tháp Chàm", "Po Klong Garai 00.jpg", "[Tycho]", "CC BY-SA 3.0"],
  ["Round boat, Phan Thiết", "Round boat Phan Thiet.JPG", "Dragfyre", "CC BY-SA 3.0"],
  ["Trấn Biên temple of literature, Biên Hòa", "Văn Miếu Trấn Biên Đồng Nai, ngày 27 tháng 9 năm 2019 (5).jpg", "Phương Huy", "CC BY-SA 4.0"],
  ["Central post office, Sài Gòn", "20190923 Saigon Central Post Office-1.jpg", "Balon Greyjoy", "CC0"],
];
// A dark colour from each picture word's photo
window.PIC_TINTS={"aodai":"44281d","aokhoac":"37362a","aosomi":"36332b","aothun":"4e1214","baibien":"23343e","balo":"332e2f","ban":"2c2a27","banchai":"2c2f35","banchan":"352d2c","banhmi":"392b27","banhxeo":"2b2a17","bantay":"322f2f","bao":"272a30","bat":"232323","benhvien":"3f3013","bep":"321e10","bia":"28251d","bo":"383828","bunbo":"472f1a","but":"26283b","ca":"25201d","cachua":"4e1a12","cam":"3a3027","caphe":"3c3125","carot":"393928","cau":"27323a","caurong":"222f3a","cauthang":"24211f","cauvang":"30332e","cauvong":"2d2b20","cay":"343729","chai":"303c24","chanh":"27221b","chao":"231f23","chao2":"322f31","chiakhoa":"2d2216","chim":"313018","cho":"2d2e34","cho2":"2f2f27","choi":"2c261f","chua":"252f35","chuoi":"4e3c12","coc":"313031","com":"212122","congvien":"293222","cua":"2f1c13","cua1":"37302a","cuaso":"3a3127","dainoi":"2c3035","dao":"383329","dao2":"102a43","daugoi":"3f2722","dauphu":"25262d","den":"2d2516","dengt":"27323a","dep":"38261d","dia":"262523","dienthoai":"332d28","dongho":"3e2e1f","dua":"403321","dua2":"2e221b","duahau":"2d2f2c","dudu":"3a310f","duong":"383129","duong2":"2d2d27","ga":"331610","ghe":"352e2c","giay":"342f2c","giuong":"2d2315","goi":"2f2f32","goicuon":"22272f","guong":"372c24","halong":"30352c","hang":"282a18","hoa":"292c17","hoasen":"1a281b","hochieu":"1a213f","hoian":"3b2c21","kemdr":"26231c","khachsan":"342d2d","khan":"33312e","khi":"26211c","kinh":"2e3133","lon":"3d2c24","mat":"38241c","mattrang":"212121","mattroi":"23221f","may":"1c2237","maybay":"152b4c","maygiat":"303031","maytinh":"383329","meo":"35312c","mieng":"2d1f15","miquang":"34302c","mu":"2f2e33","mua":"2a2928","mubh":"2e231a","mui":"3d2524","muoi":"23221f","muoi2":"3b2a19","nemran":"3c3721","ngontay":"3e2323","nha":"42301f","nhahang":"2a2824","nhatho":"2e3333","nhathuoc":"22271c","nhavs":"352e2c","noi":"272523","noicom":"252626","nonla":"32350d","nui":"2c3533","nuoc":"202221","nuocmam":"322321","nuocmia":"262820","o":"313031","ot":"2f360d","oto":"302f2b","pho":"31271c","quadua":"32302e","quancf":"2c2c2b","quanjean":"292d38","quat":"31322e","ran":"2b2b18","rang":"332227","raumuong":"3a3c25","ruong":"252c25","sach":"27261e","sanbay":"292d2b","saurieng":"2b1f18","sieuthi":"36312b","song":"2b3327","tai":"2c1d19","tat":"2f2017","tauhoa":"2f3126","taxi":"36240d","thac":"1e292d","thanhlong":"402520","thia":"4b3516","thitbo":"4e2212","thitga":"292623","thitlon":"3a3427","thuyen":"2c2e2b","tien":"352820","tivi":"251e1d","toc":"293035","toi":"35302c","tom":"46321b","tra":"32322f","trau":"353028","trung":"3d2f1b","truong":"322f2f","tulanh":"26231d","tuyet":"312f32","vay":"303131","vi":"2f2723","vit":"1c2327","voi":"2b3214","xaphong":"322510","xebuyt":"2d3431","xedap":"2f2b26","xemay":"2c2d35","xichlo":"302113","xoai":"3b3224","xoi":"2d3013"};
