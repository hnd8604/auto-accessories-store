-- ============================================================
-- V3: Thu hồi CART_GET_BY_ID khỏi role USER
--
-- CartService.getCartById không kiểm tra giỏ có thuộc người gọi hay không,
-- và cart id là số tăng dần -> USER nào cũng đọc được giỏ (kèm userId) của
-- mọi người bằng cách thử GET /carts/1, /carts/2, ... (IDOR).
--
-- Khách hàng đã có GET /carts/my-cart (lấy giỏ theo user trong JWT) nên
-- không cần quyền này. ADMIN vẫn giữ (V2 gán mọi permission cho ADMIN).
--
-- Không sửa V2 vì DB đã chạy V2 sẽ lệch checksum (validate-on-migrate).
-- Redis được RolePermissionRedisSync xoá rồi nạp lại từ Postgres mỗi lần
-- app khởi động, nên quyền cũ trong Redis cũng mất sau khi deploy.
-- ============================================================

DELETE FROM role_permissions
WHERE role_id = 'USER'
  AND permissions_id = 'CART_GET_BY_ID';
