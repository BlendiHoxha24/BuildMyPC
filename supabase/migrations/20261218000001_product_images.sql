-- Product pictures for databases seeded before they were added to
-- products.sql, whose inserts skip rows that already exist. Each link is the
-- maker's own picture of that exact model. Intel's processor pages show only a
-- generic badge, so Intel processors keep the drawing of their kind of part.
update public.products as p set image_url = v.image_url
from (values
  ('asus-prime-b650-plus-wifi', 'https://dlcdnwebimgs.asus.com/gain/c2fa1386-221a-4263-9928-51ff27a40790/w600/fwebp'),
  ('asus-tuf-gaming-b650em-plus-wifi', 'https://dlcdnwebimgs.asus.com/gain/54ff3055-4a42-4d29-8d35-78b686de8b70/w600/fwebp'),
  ('asus-tuf-gaming-b850-pro-wifi7-w-neo', 'https://dlcdnwebimgs.asus.com/gain/820e256b-e6d8-4b32-a83c-7dce87421076/w600/fwebp'),
  ('asus-tuf-gaming-b850i-wifi-neo', 'https://dlcdnwebimgs.asus.com/gain/8e27719b-ebe4-4fa3-9fa8-30d8c7f8056d/w600/fwebp'),
  ('asus-tuf-gaming-x870-plus-wifi', 'https://dlcdnwebimgs.asus.com/gain/64c122cf-1bab-4bac-aa97-591e1573dd29/w600/fwebp'),
  ('asus-prime-b550m-a-wifi-ii', 'https://dlcdnwebimgs.asus.com/gain/2d1010dc-327c-4b58-88fb-89a677a32b02/w600/fwebp'),
  ('asus-prime-b760m-f-d4', 'https://dlcdnwebimgs.asus.com/gain/24e170d8-6239-4db8-84eb-efcaa75160ea/w600/fwebp'),
  ('asus-prime-b760m-a-ax6', 'https://dlcdnwebimgs.asus.com/gain/67f530aa-1a37-4732-a1a7-d1b2943f2583/w600/fwebp'),
  ('asus-prime-h610m-d', 'https://dlcdnwebimgs.asus.com/gain/6bf4e38c-9318-413e-bb32-198201811783/w600/fwebp'),
  ('asus-prime-b860-plus-wifi', 'https://dlcdnwebimgs.asus.com/gain/ffe2dcbc-7f15-4bf4-b9ce-3f9ca09b5c4a/w600/fwebp'),
  ('corsair-vengeance-32-gb-2-x-16-gb-ddr5-6000-cl36', 'https://assets.corsair.com/image/upload/c_scale%2Cq_auto%2Cw_600/products/Memory/vengeance-ddr5-config/Vengeance-DDR5-2UP-BLACK_01.png'),
  ('corsair-vengeance-64-gb-2-x-32-gb-ddr5-6000-cl40', 'https://assets.corsair.com/image/upload/c_scale%2Cq_auto%2Cw_600/products/Memory/vengeance-ddr5-amd-blk-config/2up/VENGEANCE_DDR5_GREY_AMD_01.png'),
  ('corsair-vengeance-lpx-32-gb-2-x-16-gb-ddr4-3200-cl16', 'https://res.cloudinary.com/corsair-pwa/image/upload/c_scale%2Cq_auto%2Cw_600/products/Memory/CMK32GX4M2E3200C16/Gallery/VENG_LPX_BLK_01.png'),
  ('asus-dual-geforce-rtx-5060-8gb', 'https://dlcdnwebimgs.asus.com/gain/53f9bac2-10d5-452c-bfba-7b2af7bc8802/w600/fwebp'),
  ('asus-dual-geforce-rtx-5060-ti-16gb-oc', 'https://dlcdnwebimgs.asus.com/gain/d9408583-9a6f-4a2b-b721-c09f1fe8cf99/w600/fwebp'),
  ('asus-dual-radeon-rx-9060-xt-16gb', 'https://dlcdnwebimgs.asus.com/gain/04a59456-14f6-4faf-80b3-3741d56f563c/w600/fwebp'),
  ('asus-prime-radeon-rx-9060-xt-16gb-oc', 'https://dlcdnwebimgs.asus.com/gain/587f1487-174b-43e2-80b6-0d889d87d627/w600/fwebp'),
  ('asus-prime-radeon-rx-9070-xt-16gb-oc', 'https://dlcdnwebimgs.asus.com/gain/926199b9-c091-410f-a3ad-bda8a4a8f960/w600/fwebp'),
  ('samsung-990-evo-plus-1-tb', 'https://images.samsung.com/is/image/samsung/p6pim/uk/mz-v9s1t0bw/gallery/uk-990-evo-plus-nvme-m2-ssd-mz-v9s1t0bw-544057491?$684_547_PNG$'),
  ('corsair-rm750e-white', 'https://assets.corsair.com/image/upload/c_scale%2Cq_auto%2Cw_600/products/Power-Supply-Units/base-rme-wht-2025-config/gallery/rm750e_wht_01.png'),
  ('be-quiet-pure-power-13-m-750w', 'https://www.bequiet.com/cdn/shop/files/ImageServer_784581a3-9943-439d-ba03-ea58bd95d678.webp?v=1796031621&width=600'),
  ('be-quiet-pure-power-13-m-850w', 'https://www.bequiet.com/cdn/shop/files/ImageServer_32410e6b-8278-41e8-8406-028377338a2f.webp?v=1796031602&width=600'),
  ('corsair-frame-4000d-rs-argb', 'https://assets.corsair.com/image/upload/c_scale%2Cq_auto%2Cw_600/products/Cases/frame-4000d/Content/FRAME-4000D-RS-ARGB/Gallery/CC-9011296-WW_01.png'),
  ('fractal-design-pop-air-rgb-orange-core', 'https://assets.fractal-design.com/images/uxzbxy2o/production/0e2296bcb6811aa9dca1252334c95e5759ce5ce2-2560x3200.png?w=600&fm=webp'),
  ('fractal-design-north-chalk-white', 'https://assets.fractal-design.com/images/uxzbxy2o/production/1b97e24bef6749691603d959fd9951c7ca6f0d9f-2560x3200.png?w=600&fm=webp'),
  ('arctic-liquid-freezer-iii-pro-360', 'https://www.arctic.de/media/c6/8f/e4/1741780195/Liquid_Freezer_III_Pro_360_Black_g00.png'),
  ('be-quiet-pure-rock-3-black', 'https://www.bequiet.com/cdn/shop/files/ImageServer_47d18362-76a3-433a-aad0-3116c805e314.webp?v=1795696828&width=600')
) as v (id, image_url)
where p.id = v.id and p.image_url is null;
