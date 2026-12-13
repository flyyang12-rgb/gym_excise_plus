# 站姿拉伸循环 GIF 制作记录

三项均使用内置 imagegen 生成六姿势分帧；Pillow 只负责等格裁帧、缩小、共享调色板与 GIF 编码。画风参考本项目 `standing-quads-motion-v2.jpg`：灰白人体、肌肉轮廓、黑色短裤、红色目标肌肉、白底。没有擦除或编辑第三方水印。

每项为 180×180、10 帧、6 个不同姿势、3.24 秒无限循环。JPG 为最后的保持姿势，仅在系统减少动态效果时显示。循环演示进出姿势，实际到位后保持约 30 秒；不是跟随循环反复拉动。下面的机构链接用于核对姿势；图片为原创示意，不是机构提供的素材。

## hamstrings

站姿勾脚拉腿后侧

- GIF：`standing-hamstrings-motion-v1.gif`；静态图：`standing-hamstrings-motion-v1.jpg`。
- 原始分帧：`source/standing-hamstrings-sprites.png`。
- 动作顺序：站稳 → 前脚迈出、脚跟着地、脚尖勾起 → 从髋部逐渐前倾 → 保持 → 回正。
- 画面核验：脚跟着地、脚尖朝上，背部保持自然，手留在大腿附近，不触地、不摸脚。
- [姿势参考](https://www.bhf.org.uk/informationsupport/heart-matters-magazine/activity/stretching-exercises)。

### 生成提示词

Create ONE animation sprite sheet, exactly THREE COLUMNS by TWO ROWS: six equal square cells, overall 3:2 ratio, 1536 by 1024 pixels preferred. Six poses read left-to-right then second row. Pure white background, NO borders, gutters, labels, text, logos or watermarks. The sheet will be cut into six equal cells to make a looping GIF; do not render a finished poster. The attached reference establishes the SAME visual style and figure: gray-white anatomical male with inked muscle contours, short black hair, black gym shorts, bare feet, small restrained red target muscle highlight. Match this character's face, proportions, rendering and clothing. Original drawing. NOT a photograph, no realistic skin color. Fixed orthographic camera and scale, same planted foot position and head proportions across cells; show whole body with safe white margins in every cell. Exactly two arms, two legs, anatomical hands and feet in all cells. Every step is standing: ONLY feet ever touch the floor. No mat, towel, kneeling, floor touch or deep squat. Use clearly distinct intermediate positions so the GIF depicts entry into the stretch; never six copies of the same pose. Exercise: STANDING HEEL-DOWN TOE-UP HAMSTRING STRETCH. Full-body side/three-quarter view, figure faces RIGHT; near RIGHT leg is the forward stretching leg. Highlight the BACK OF THE RIGHT THIGH in red, NOT quadriceps. Frame 1: stand upright feet hip width, arms by sides. Frame 2: right foot takes a short step forward, heel resting on floor, toes lifted, left knee softly bends. Frame 3: both hands rest lightly on upper LEFT (rear bent) thigh, torso starts hinging forward FROM THE HIP by about 10 degrees. Frame 4: hip hinge about 20 degrees, back straight natural neutral neck, right heel still firmly on ground, right toes clearly up, right knee soft almost straight. Frame 5: comfortable final hinge about 30 degrees, hips move slightly back, hands stay on the rear thigh well above its knee, no reaching toward the toes. Frame 6: same stable held stretch, neutral spine, front heel down/toes up and rear knee slightly bent. The six frames must show a clear progressive movement into the stretch. NO bowing the spine, NO hands on floor, NO straight-leg forward fold toward the foot, NO airborne raised front leg. No props needed.

### 腿后侧肌肉标记校正

Edit this six-cell animation sprite sheet. Keep the 3 columns by 2 rows grid, white background, gray anatomical man, shorts, camera, whole-body framing, six-stage standing toe-up hamstring stretch and all existing pose positions. Correct ONLY the red muscle highlight: it is currently misleading. The target is the HAMSTRINGS OF THE LEG EXTENDED FORWARD WITH ITS TOES UP. That leg extends toward the RIGHT of each image; place a restrained red highlight along the BACK of THAT forward thigh, from below buttock to above knee. The rear supporting leg whose foot remains flat must be entirely gray in all six cells. Quadriceps/front thigh and inner-thigh adductors must remain gray. In cell 1 highlight the same leg's hamstrings, at posterior upper thigh visible from side. Do not place red on both legs. Neutral spine, hands supported on rear thigh. No added text or watermark, no crop. Preserve exactly 1536x1024 canvas and equal six 512x512 cells.

## chest

扶墙单臂开胸

- GIF：`standing-chest-motion-v1.gif`；静态图：`standing-chest-motion-v1.jpg`。
- 原始分帧：`source/standing-chest-sprites.png`。
- 动作顺序：站稳 → 抬臂屈肘 → 前臂贴门框 → 身体向外微转并保持 → 放松。
- 画面核验：前臂扶固定支撑，肘部不高于肩，肩膀放松，双脚着地，上身不后仰。
- [姿势参考](https://chopib.staywellsolutionsonline.com/Bedside/22%2C36718)。

### 生成提示词

Create ONE animation sprite sheet, exactly THREE COLUMNS by TWO ROWS: six equal square cells, overall 3:2 ratio, 1536 by 1024 pixels preferred. Six poses read left-to-right then second row. Pure white background, NO borders, gutters, labels, text, logos or watermarks. The sheet will be cut into six equal cells to make a looping GIF; do not render a finished poster. The attached reference establishes the SAME visual style and figure: gray-white anatomical male with inked muscle contours, short black hair, black gym shorts, bare feet, small restrained red target muscle highlight. Match this character's face, proportions, rendering and clothing. Original drawing. NOT a photograph, no realistic skin color. Fixed orthographic camera and scale, same planted foot position and head proportions across cells; show whole body with safe white margins in every cell. Exactly two arms, two legs, anatomical hands and feet in all cells. Every step is standing: ONLY feet ever touch the floor. No mat, towel, kneeling, floor touch or deep squat. Use clearly distinct intermediate positions so the GIF depicts entry into the stretch; never six copies of the same pose. Exercise: STANDING ONE-ARM DOORWAY CHEST STRETCH. Camera front three-quarter view, torso and chest visible, slim fixed vertical gray door jamb positioned on viewer LEFT of figure, identical position in every cell. RIGHT forearm rests against that jamb with RIGHT elbow bent 90 degrees just below shoulder height; wrist vertically above elbow, shoulder not shrugged. Left hand rests at waist. Highlight right pectoral chest muscle softly in red, not arms. Frame 1: stand near jamb with arms down and upright torso. Frame 2: raise right elbow part way toward the jamb, keeping feet firmly planted. Frame 3: right forearm vertical and touching jamb; elbow slightly below shoulder; body still neutral. Frame 4: gently rotate torso AWAY from the right arm/jamb about 5 degrees, feet stable. Frame 5: gently rotate torso away another few degrees, keeping forearm contact and shoulders low. Frame 6: hold the gentle final chest stretch, no spine arch and no deep twist. Both feet planted, stable stance, small comfortable movement. The RIGHT shoulder stays connected to right upper arm, arm not twisted or hyperextended. The jamb is just a narrow fixed support, do not include a whole room or large gray wall. Same body proportions and jamb position in all frames.

## hip-flexor

低台阶弓步拉髋前侧

- GIF：`standing-hip-flexor-motion-v1.gif`；静态图：`standing-hip-flexor-motion-v1.jpg`。
- 原始分帧：`source/standing-hip-flexor-sprites.png`。
- 动作顺序：前脚踩稳低台阶 → 双手放前腿大腿 → 上身直立轻轻前移 → 保持 → 收回。
- 画面核验：前脚在低台阶，后脚着地，身体直立，不跪地，不使用高凳，不塌腰。
- [姿势参考](https://www.wwl.nhs.uk/media/.leaflets/65782f3d32ba36.26336801.pdf)。

### 生成提示词

Create ONE animation sprite sheet, exactly THREE COLUMNS by TWO ROWS: six equal square cells, overall 3:2 ratio, 1536 by 1024 pixels preferred. Six poses read left-to-right then second row. Pure white background, NO borders, gutters, labels, text, logos or watermarks. The sheet will be cut into six equal cells to make a looping GIF; do not render a finished poster. The attached reference establishes the SAME visual style and figure: gray-white anatomical male with inked muscle contours, short black hair, black gym shorts, bare feet, small restrained red target muscle highlight. Match this character's face, proportions, rendering and clothing. Original drawing. NOT a photograph, no realistic skin color. Fixed orthographic camera and scale, same planted foot position and head proportions across cells; show whole body with safe white margins in every cell. Exactly two arms, two legs, anatomical hands and feet in all cells. Every step is standing: ONLY feet ever touch the floor. No mat, towel, kneeling, floor touch or deep squat. Use clearly distinct intermediate positions so the GIF depicts entry into the stretch; never six copies of the same pose. Exercise: STANDING HIP FLEXOR STRETCH ON A LOW FIXED STEP. Full body side view, figure facing RIGHT. A solid small low gray step, about 15 cm high (below mid-shin), stays in exactly the same position in all cells. Near RIGHT foot rests on step; LEFT leg extends back with left toes on floor; both knees high above the floor. Highlight FRONT OF REAR LEFT HIP near groin only in muted red. Frame 1: right foot already planted on the low step, left foot on floor behind, torso upright over hips, hands lightly at waist. Frame 2: hands move to rest lightly on upper right thigh (well above knee), torso remains upright. Frame 3: pelvis gently tucks into neutral, right knee slightly bends, weight shifts forward a small amount. Frame 4: a little more shift forward with trunk vertical and rear leg nearly straight. Frame 5: comfortable shallow final split stance stretch, front knee around 50 degrees bend, rear hip extended without arching low back, hands still on upper front thigh. Frame 6: same stable held final posture. No leaning torso over the front thigh, no exaggerated lunge, no high stool or bench, no kneeling, no heels dramatically lifted, no hands on knee cap. Only the right foot on the fixed step and the left foot on floor. Frames 1 through 5 show a small but visibly progressive forward shift, and animation will play backwards to return. Keep step, rear toes and camera position identical across cells.
