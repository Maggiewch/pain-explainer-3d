// Reference conditions, part D: the knee series (膝盖专区).
// Checked against NICE NG226 (osteoarthritis, 2022), OARSI 2019, ESSKA meniscus consensus (2016/2020),
// the JOSPT knee pain & mobility clinical practice guideline (2018), and tendon / running-injury consensus papers.
export const CASES = {};

const QUAD = ['vastus_medialis_muscle','vastus_lateralis_muscle','rectus_femoris_muscle'];
const GMED = ['gluteus_medius_muscle'];
const HAMS = ['semitendinosus_muscle','semimembranosus_muscle','long_head_of_biceps_femoris'];
const FRONT  = {target:'patella', dir:{ant:1, lat:.3, up:.15}, dist:.42};
const MEDIAL = {target:'medial_meniscus', dir:{lat:-1, ant:.55, up:.15}, dist:.36};
const LATERAL = {target:'patella', dir:{lat:1, ant:.4, up:.1}, dist:.36};
const JOINT  = {target:'medial_meniscus', dir:{lat:-1, ant:.35, up:.3}, dist:.3};
const THIGH  = {target:{mix:['patella','femur'], t:.45}, dir:{ant:.85, lat:.5, up:.1}, dist:.85};
const HIPV   = {target:'gluteus_medius_muscle', dir:{lat:1, ant:-.35, up:.1}, dist:.75};
const ITBV   = {target:{mix:['patella','femur'], t:.35}, dir:{lat:1, ant:.15, up:.1}, dist:1};
const QUAD_STYLE = {legend:'股四头肌', icon:'cuff', color:0xC0584C};
const HIP_STYLE = {legend:'臀中肌（髋外展）', icon:'cuff', color:0xC46A4C};
const DRUG_K = pro=>({id:'drug', n:'止痛药（外用优先）', who:'医生', tag:'common', target:'knee', label:'短期缓解疼痛', say:'需要时短期用药，优先外用消炎止痛药，帮助先动起来。', pro});
const ACU_K = (say)=>({id:'acu', n:'针灸', who:'治疗师', tag:'tcm', target:'acu', label:'', say, pro:'国内临床常用；NICE NG226 不推荐针灸治疗骨关节炎，其他膝痛的研究质量有限。'});
const STD_FLAGS = ['膝盖又红又肿又热，同时发烧','摔伤、扭伤后走不了路，或骨头上一按就剧痛','受伤后 1–2 小时内膝盖迅速肿得很大','膝盖卡住、完全伸不直，或经常打软腿'];
const STD_FLAGS_PRO = [['sure','红肿热痛伴发热：排除化脓性关节炎，需急诊。'],['sure','外伤后不能负重或有骨性压痛：按渥太华膝关节规则考虑拍片。'],['common','外伤后迅速出现的大量积液多为关节内出血，常见于前交叉韧带断裂、骨折或髌骨脱位。']];

/* ───────── 膝骨关节炎 ───────── */
CASES.knee_oa = {
  id:'knee_oa', short:'膝关节炎', name:'膝骨关节炎', alias:'俗称“膝盖退化”“骨刺”', side:'right',
  roles:{ focus:QUAD, lesion:['articular_capsule_of_knee_joint'] },
  sets:{ hip:GMED, ham:HAMS },
  setStyle:{ hip:HIP_STYLE, ham:{legend:'腘绳肌', icon:'release', color:0xB97A63} },
  legend:{ focus:'股四头肌 · 保护膝盖的主力', lesion:'膝关节囊（滑膜）', lesionT:'膝关节囊（滑膜发炎、积液）' },
  inflate:.0025, painSize:.06,
  points:{
    pain:{s:'medial_meniscus', surface:{lat:-1, ant:.35}},
    mm:{s:'medial_meniscus', shift:{lat:-.01}},
    capLbl:{s:'articular_capsule_of_knee_joint', shift:{up:.03, ant:.02}},
    vmo:{s:'vastus_medialis_muscle', end:'down', band:.04},
    quadLbl:{s:'rectus_femoris_muscle', level:{bone:'femur', cun:9, div:19}},
    hipLbl:'gluteus_medius_muscle',
    hamLbl:{s:'semitendinosus_muscle', level:{bone:'femur', cun:8, div:19}},
  },
  painAt:'pain',
  views:{ front:FRONT, medial:MEDIAL, joint:JOINT, thigh:THIGH, hip:HIPV },
  ACU:{ ST35:{code:'ST35', why:'犊鼻和内膝眼合称“膝眼”，膝痛最常用的局部穴。'}, 'EX-LE4':{code:'EX-LE4', why:'与犊鼻相配，针尖朝向关节间隙。'}, SP9:{code:'SP9', why:'位于膝内下方，内侧膝痛、关节肿常用。'}, GB34:{code:'GB34', why:'筋会，膝外侧和下肢筋病常用。'}, ST36:{code:'ST36', why:'胃经合穴，膝胫酸痛、下肢无力常用。'} },
  GOALS:[
    {id:'edu', n:'弄懂它，别怕动', say:'关节炎不是“磨坏了就不能用”', why:'软骨靠活动时的挤压和放松换取营养。完全不动，关节会更僵、肌肉更弱、痛得更明显。', phase:0},
    {id:'pain', n:'控制疼痛和肿', say:'先把痛降到能活动的程度', why:'外用药、短期调整活动量、必要时注射，都是为了让你能开始练。', phase:0},
    {id:'load', n:'练出保护膝盖的力量', say:'肌肉是膝盖的“减震器”', why:'股四头肌和臀肌有力，膝盖受到的冲击更小、更稳。这是效果最确定的治疗。', phase:1},
    {id:'life', n:'控制体重、保持运动', say:'把好的效果留住', why:'体重每减少 1 千克，走路时膝盖每一步少受约 4 千克的力。规律步行、骑车、游泳都很好。', phase:2},
  ],
  goalsTitle:'按这个顺序，一步步改善它',
  goalsSub:'膝骨关节炎是整个关节的“慢性劳损 + 修复不足”，不只是软骨磨损。运动、减重和教育是一线治疗，比任何药物和手术都排在前面。',
  escalate:'效果不好时：规范运动和减重 3–6 个月仍严重影响生活，或夜间静息痛明显，转骨科评估是否需要关节置换。关节镜清理对骨关节炎没有长期获益。',
  TX:[
    {id:'edu', goal:'edu', n:'疼痛教育与活动调整', who:'治疗师', tag:'sure', target:'knee', label:'痛不等于损伤在加重', say:'了解关节炎是怎么回事，痛的时候适当减量，但不要停止活动。', home:'痛得明显时减少爬山、爬楼和久站，但每天仍保持活动', pro:'教育和自我管理是 NICE NG226、OARSI 的核心推荐。'},
    DRUG_K('外用 NSAIDs 为首选药物；口服 NSAIDs 短期使用并评估胃肠、肾、心血管风险；不推荐对乙酰氨基酚常规使用、不推荐强阿片类。'),
    {id:'inject', goal:'pain', n:'关节腔激素注射', who:'医生', tag:'common', target:'joint', label:'注射进关节腔', say:'痛和肿明显、影响练习时，短期止痛效果明确。', pro:'短期（数周）有效，可作为运动治疗的辅助；不推荐玻璃酸钠注射（NICE NG226）。'},
    {id:'manual', goal:'pain', n:'手法与软组织放松', who:'治疗师', tag:'common', target:'thigh', label:'放松大腿周围的肌肉', say:'放松大腿前后、膝周紧张的肌肉，配合关节松动，改善活动度。', pro:'手法治疗仅作为运动治疗的辅助（NICE NG226）。'},
    ACU_K('刺激膝周和小腿的穴位，缓解疼痛和僵硬。'),
    {id:'strength', goal:'load', n:'股四头肌和髋部力量训练', who:'自己', tag:'sure', target:'focus', label:'练这几块肌肉', say:'直腿抬高、靠墙浅蹲、坐站起立、侧卧抬腿，从不痛的范围开始，逐步加量。', home:'每天练股四头肌和臀部：直腿抬高、坐站起立、侧卧抬腿，各 2–3 组', pro:'治疗性运动是证据最充分的一线治疗，效果与口服 NSAIDs 相当且更安全。'},
    {id:'walk', goal:'life', n:'规律步行或骑车', who:'自己', tag:'sure', target:'focus', label:'规律的有氧运动', say:'每天累计走 20–30 分钟，或骑固定自行车、游泳。可以分几次完成。', home:'每天累计快走或骑车 20–30 分钟，可以分几次', pro:'有氧运动改善疼痛和功能；可用疼痛监测模型（运动中疼痛 ≤ 5/10、次晨恢复）指导加量。'},
    {id:'weight', goal:'life', n:'控制体重', who:'自己', tag:'sure', target:'knee', label:'减轻膝盖每一步的负荷', say:'超重的人减重 5%–10%，疼痛和功能就会明显改善。', home:'超重时，目标先减 5% 体重', pro:'减重 ≥ 5% 对超重的膝骨关节炎患者有临床意义的改善（IDEA 试验等）。'},
    {id:'cane', goal:'pain', n:'手杖（拿在健侧手）', who:'自己', tag:'common', target:'knee', label:'分担膝盖的负荷', say:'痛得明显时用手杖，拿在好腿那一侧的手里，和痛腿同时迈出。', pro:'手杖可降低膝内侧负荷；作为短期或长期辅助。'},
  ],
  defaults:{phase:0, acu:{ST35:true, 'EX-LE4':true, SP9:true, GB34:true, ST36:false}, tx:{edu:true, drug:true, inject:false, manual:true, acu:true, strength:true, walk:true, weight:true, cane:false}},
  steps:{
    where:{title:'膝盖内侧和周围痛，活动多了更明显', sub:'早上起床膝盖发僵，活动几分钟就好（一般不超过 30 分钟）；走得多、上下楼、天冷时更痛。',
      pro:[['sure','45 岁以上、活动相关的膝痛、晨僵 ≤ 30 分钟，可以临床诊断膝骨关节炎，不需要先拍片（NICE NG226）。'],['common','内侧间室最常受累，所以痛多在膝内侧；严重时出现内翻（“O 形腿”）。'],['sure','影像上的严重程度和疼痛程度对应不好。']],
      scene:{view:'front', skin:[.45,.9], bones:.5, pain:1, labels:[['pain','痛常在这里','pain']]}},
    what:{title:'整个关节都在变化：软骨变薄、骨头增生、滑膜发炎', sub:'不只是“软骨磨损”。软骨、软骨下骨、半月板、滑膜和周围肌肉都参与其中。',
      pro:[['sure','骨关节炎是累及整个关节的疾病：软骨退变、软骨下骨重塑和骨髓病变、骨赘、滑膜炎、半月板退变。'],['common','软骨本身没有神经，疼痛主要来自软骨下骨、滑膜、关节囊和周围肌腱。']],
      scene:{view:'joint', skin:[0,.08], bones:.95, lesion:1, thick:1, lesionGlow:1, labels:[['mm','内侧半月板','focus'],['capLbl','滑膜发炎、积液','target']]}},
    why:{
      now:{title:'关节受到的负荷，长期超过它的修复能力', sub:'年龄、体重、旧伤（半月板、韧带）、力线（O 形腿）、肌肉无力，都会让负荷集中在内侧。',
        scene:{view:'joint', skin:[0,.08], bones:.95, lesion:1, thick:1, lesionGlow:1, pain:1, labels:[['mm','内侧负荷集中','pain'],['capLbl','滑膜发炎','target']]}},
      normal:{title:'健康时，软骨和半月板把压力均匀分散', sub:'股四头肌有力时，走路落地的冲击先被肌肉吸收，关节面受力平稳。',
        scene:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'slow', labels:[['vmo','肌肉先吸收冲击','focus']]}},
      pro:[['sure','肥胖、既往膝外伤、女性、年龄是主要危险因素。'],['common','股四头肌无力既是危险因素，也是结果；加强后疼痛和功能改善。'],['sure','规律跑步等运动不会增加普通人患膝骨关节炎的风险。']]},
    goalsPro:[['sure','一线治疗：教育、运动、超重者减重（NICE NG226、OARSI 2019）。'],['sure','不推荐：关节镜灌洗清理、玻璃酸钠注射、氨基葡萄糖和软骨素（证据不支持）。']],
    planCite:'NICE NG226《骨关节炎的诊断和管理》（2022）；OARSI 膝、髋骨关节炎非手术治疗指南（2019）；Lancet 骨关节炎综述（2019）',
    home:{scene:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', glow:1, glowAll:true, labels:[['vmo','每天练','glow']]}, pro:[['common','运动中疼痛不超过 5 分（满分 10 分）、第二天早上恢复到平时水平，就是可以接受的运动量。'],['exp','把运动拆成一天几次的小段，更容易坚持。']]},
    flags:{sub:'出现以下情况请尽快就医，或联系我。', items:[...STD_FLAGS, '夜里不活动也痛醒，或体重不明原因下降'],
      pro:STD_FLAGS_PRO, scene:{view:'front', skin:[.45,.9], bones:.5, pain:1}},
  },
  goalScenes:{
    edu:{view:'joint', skin:[0,.08], bones:.95, lesion:.6, labels:[['mm','软骨靠活动换营养','focus']]},
    pain:{view:'front', skin:[.3,.8], bones:.6, lesion:.6, pain:.6, labels:[['pain','先让痛和肿退下去','pain']]},
    load:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', sets:{hip:.6}, labels:[['vmo','股四头肌','focus']]},
    life:{view:'thigh', skin:[.2,.6], bones:.7, focus:.8, stripe:1, mode:'slow', labels:[['quadLbl','保持运动','focus']]},
  },
  targetScenes:{
    knee:{view:'front', skin:[.45,.9], bones:.5, focus:.5, labels:[['pain','$label','focus']]},
    joint:{view:'joint', skin:[0,.08], bones:.95, lesion:1, thick:1, lesionGlow:1, labels:[['capLbl','$label','target']]},
    thigh:{view:'thigh', skin:[.06,.5], bones:.7, focus:.8, sets:{ham:.8}, glow:1, labels:[['quadLbl','$label','release'],['hamLbl','腘绳肌','release']]},
    focus:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', glow:1, glowAll:true, sets:{hip:1}, labels:[['vmo','$label','glow'],['hipLbl','臀中肌','cuff']]},
    acu:{view:'front', skin:[.16,.8], bones:.4, acu:true},
  },
};

/* ───────── 半月板损伤 ───────── */
CASES.meniscus_tear = {
  id:'meniscus_tear', short:'半月板损伤', name:'半月板损伤', alias:'内侧半月板撕裂（扭伤或退变）', side:'right',
  roles:{ focus:QUAD, lesion:['medial_meniscus'] },
  sets:{ ham:HAMS, mcl:['superficial_part_of_tibial_collateral_ligament'] },
  setStyle:{ ham:{legend:'腘绳肌', icon:'release', color:0xB97A63}, mcl:{legend:'内侧副韧带', icon:'delt', color:0xD9C27F} },
  legend:{ focus:'股四头肌 · 稳住膝盖', lesion:'内侧半月板（正常）', lesionT:'内侧半月板（撕裂）' },
  inflate:.0012, painSize:.055,
  points:{
    pain:{s:'medial_meniscus', surface:{lat:-1, ant:-.1}},
    mm:{s:'medial_meniscus', shift:{lat:-.012, ant:-.008}},
    lm:{s:'lateral_meniscus', shift:{lat:.01}},
    mclLbl:'superficial_part_of_tibial_collateral_ligament',
    vmo:{s:'vastus_medialis_muscle', end:'down', band:.04},
    hamLbl:{s:'semitendinosus_muscle', level:{bone:'femur', cun:8, div:19}},
  },
  painAt:'pain',
  views:{ front:FRONT, medial:MEDIAL, joint:JOINT, thigh:THIGH },
  ACU:{ 'EX-LE4':{code:'EX-LE4', why:'内膝眼，靠近内侧关节间隙。'}, ST35:{code:'ST35', why:'与内膝眼合称膝眼，局部取穴。'}, SP9:{code:'SP9', why:'位于内侧关节线下方，内侧膝痛常用。'}, LR8:{code:'LR8', why:'位于膝内侧腘横纹端，膝股内侧痛常用。'} },
  GOALS:[
    {id:'calm', n:'让肿和痛退下去', say:'先别反复去“卡”它', why:'避开深蹲、盘腿和扭转，肿痛消退后，膝盖才能恢复伸直和弯曲。', phase:0},
    {id:'move', n:'恢复伸直和弯曲', say:'先把膝盖伸直', why:'膝盖伸不直，走路就会跛，股四头肌也会很快变弱。', phase:0},
    {id:'load', n:'练出力量和控制', say:'让肌肉替半月板分担', why:'股四头肌和臀部有力、落地和转身控制得好，半月板受到的挤压和剪切就小。', phase:1},
    {id:'return', n:'逐步回到运动', say:'从直线到转身，从慢到快', why:'先直线跑，再变向、跳跃，最后回到对抗运动。', phase:2},
  ],
  goalsTitle:'按这个顺序，一步步修好它',
  goalsSub:'半月板外 1/3 有血供，能愈合；内 2/3 没有血供，但多数撕裂通过运动治疗也能不痛、恢复功能。中年以后的退变性撕裂，运动治疗和关节镜手术的效果相当。',
  escalate:'需要手术评估：膝盖真正卡住伸不直（交锁，常见于桶柄样撕裂）、年轻人急性外伤性撕裂伴明显机械症状，或规范运动治疗 3 个月仍无改善。',
  TX:[
    {id:'modify', goal:'calm', n:'避开深蹲和扭转', who:'自己', tag:'common', target:'joint', label:'这些动作挤压半月板', say:'暂时不深蹲、不盘腿、不跪坐，转身时脚跟着转，别在膝盖弯着时拧。', home:'暂时不深蹲、不盘腿、不跪；转身时整个身体一起转', pro:'屈膝负重加旋转时半月板受到的剪切最大。'},
    {id:'ice', goal:'calm', n:'冷敷和加压', who:'自己', tag:'exp', target:'knee', label:'冷敷这里', say:'急性期肿痛时，每次冷敷 10–15 分钟，可配合弹力绷带。', home:'肿痛时冷敷 10–15 分钟，一天几次', pro:'短期缓解疼痛和肿胀；证据有限。'},
    DRUG_K('NSAIDs 短期缓解疼痛和积液；注意禁忌。'),
    {id:'manual', goal:'move', n:'关节松动与软组织放松', who:'治疗师', tag:'common', target:'thigh', label:'放松这里，帮膝盖伸直', say:'放松大腿后侧和膝周紧张的肌肉，轻柔活动关节，帮助恢复伸直。', pro:'作为运动治疗的辅助，改善活动度。'},
    ACU_K('刺激膝周穴位，缓解疼痛和肿胀。'),
    {id:'rom', goal:'move', n:'伸直和弯曲练习', who:'自己', tag:'common', target:'focus', label:'先把膝盖伸直', say:'坐着把脚跟垫高、膝盖自然伸直，收紧大腿；再在不痛的范围内慢慢弯。', home:'坐位脚跟垫高，收紧大腿 5 秒 × 10 次，一天几次', pro:'早期恢复完全伸直，预防股四头肌抑制和跛行。'},
    {id:'strength', goal:'load', n:'股四头肌、臀部力量与平衡', who:'自己', tag:'sure', target:'focus', label:'主要练这几块', say:'从直腿抬高、靠墙浅蹲、台阶训练，到单腿站平衡，逐步加量。', home:'每天练直腿抬高、靠墙浅蹲和单腿站，各 2–3 组', pro:'中老年退变性撕裂：运动治疗与关节镜部分切除效果相当（多项 RCT，如 ESCAPE、FIDELITY）。'},
    {id:'return', goal:'return', n:'逐步回到运动', who:'自己', tag:'exp', target:'focus', label:'从直线到变向', say:'先直线慢跑，再变向、跳跃，最后回到对抗。每一步没有肿和卡住，再进下一步。', pro:'按功能标准而非时间逐步回归。'},
    {id:'surgery', goal:'return', n:'手术评估', who:'医生', tag:'sure', target:'joint', label:'缝合或部分切除', say:'有交锁、年轻人急性撕裂，医生会评估缝合或部分切除。', pro:'可修复的撕裂优先缝合以保留半月板；退变性撕裂不推荐常规关节镜手术（BMJ 指南 2017）。'},
  ],
  defaults:{phase:0, acu:{'EX-LE4':true, ST35:true, SP9:true, LR8:false}, tx:{modify:true, ice:true, drug:false, manual:true, acu:true, rom:true, strength:true, return:false, surgery:false}},
  steps:{
    where:{title:'痛在膝盖内侧的关节缝上', sub:'下蹲起身、扭转、上下楼时痛；有时觉得膝盖里“卡一下”，或伸直时差一点。',
      pro:[['common','关节线压痛对半月板损伤的敏感度较高，但特异度一般；McMurray、Thessaly 试验可辅助判断。'],['common','急性外伤性撕裂多见于年轻人屈膝扭转；退变性撕裂多见于 40 岁以上，常无明显外伤。'],['sure','真正的交锁（卡住伸不直）需要尽早手术评估。']],
      scene:{view:'medial', skin:[.45,.9], bones:.5, pain:1, labels:[['pain','关节缝上痛','pain']]}},
    what:{title:'半月板是垫在股骨和胫骨之间的两块“软垫”', sub:'内侧的像字母 C，外侧的像字母 O。内侧半月板和关节囊、内侧副韧带连得更紧，活动度小，更容易撕裂。',
      pro:[['sure','半月板承担膝关节约 50% 以上的负荷，增加接触面积、分散压力、辅助稳定。'],['common','外 1/3（红区）有血供，撕裂可愈合；内 2/3（白区）几乎无血供。']],
      scene:{view:'joint', skin:[0,.08], bones:.95, lesion:1, lesionGlow:1, sets:{mcl:.8}, labels:[['mm','内侧半月板','target']]}},
    why:{
      now:{title:'屈膝负重时扭了一下，或长期退变后一次小动作撕开', sub:'膝盖弯着、脚踩地、身体一转，半月板被股骨和胫骨挤住又拧着，就会撕裂。',
        scene:{view:'joint', skin:[0,.08], bones:.95, lesion:1, thick:1, lesionGlow:1, pain:1, labels:[['mm','撕裂、受挤压','pain']]}},
      normal:{title:'正常时，半月板随膝盖屈伸前后滑动', sub:'屈膝时半月板向后移，伸膝时向前移，始终垫在骨头之间。',
        scene:{view:'joint', skin:[0,.08], bones:.95, lesion:1, labels:[['mm','跟着关节滑动','focus']]}},
      pro:[['common','40 岁以上无症状人群的 MRI 上常见半月板撕裂，影像发现要结合症状。'],['common','退变性撕裂常与早期骨关节炎并存；疼痛可能来自骨关节炎本身。']]},
    goalsPro:[['sure','退变性撕裂首选运动治疗；关节镜部分切除不优于假手术或运动治疗。'],['common','年轻人可修复的外伤性撕裂，倾向早期缝合以保留半月板、降低日后骨关节炎风险。']],
    planCite:'ESSKA 半月板病变共识（2016 退变性、2020 外伤性）；BMJ 快速推荐：退变性膝病不推荐关节镜手术（2017）；JOSPT 膝痛与活动障碍：半月板与软骨损伤指南（2018）',
    home:{scene:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', glow:1, glowAll:true, labels:[['vmo','每天练','glow']]}, pro:[['common','练习后膝盖不比练前更肿、第二天没有加重，就可以继续。'],['exp','上下楼：上楼好腿先上，下楼痛腿先下，扶着扶手。']]},
    flags:{sub:'出现以下情况请尽快就医，或联系我。', items:['膝盖卡住伸不直，或反复卡住', ...STD_FLAGS.slice(0,3), '经常打软腿、站不稳'],
      pro:STD_FLAGS_PRO, scene:{view:'medial', skin:[.45,.9], bones:.5, pain:1}},
  },
  goalScenes:{
    calm:{view:'joint', skin:[0,.08], bones:.95, lesion:1, thick:1, lesionGlow:1, labels:[['mm','先别反复挤它','target']]},
    move:{view:'thigh', skin:[.06,.5], bones:.7, focus:.8, sets:{ham:.8}, labels:[['vmo','先把膝盖伸直','focus']]},
    load:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', labels:[['vmo','股四头肌','focus']]},
    return:{view:'thigh', skin:[.2,.6], bones:.7, focus:1, stripe:1, mode:'slow', labels:[['vmo','逐步加量','focus']]},
  },
  targetScenes:{
    knee:{view:'medial', skin:[.45,.9], bones:.5, labels:[['pain','$label','focus']]},
    joint:{view:'joint', skin:[0,.08], bones:.95, lesion:1, lesionGlow:1, labels:[['mm','$label','target']]},
    thigh:{view:'thigh', skin:[.06,.5], bones:.7, focus:.6, sets:{ham:1}, hl:['ham'], glow:1, labels:[['hamLbl','$label','release']]},
    focus:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', glow:1, glowAll:true, labels:[['vmo','$label','glow']]},
    acu:{view:'medial', skin:[.16,.8], bones:.4, acu:true},
  },
};

/* ───────── 髌腱病（跳跃膝） ───────── */
CASES.patellar_tendinopathy = {
  id:'patellar_tendinopathy', short:'跳跃膝', name:'髌腱病', alias:'俗称“跳跃膝”，常被叫作髌腱炎', side:'right',
  roles:{ focus:QUAD, lesion:[] },
  sets:{ calf:['medial_head_of_gastrocnemius','lateral_head_of_gastrocnemius','soleus_muscle'], glut:['gluteus_maximus_muscle'] },
  setStyle:{ calf:{legend:'小腿三头肌 · 落地缓冲', icon:'cuff', color:0xB97A63}, glut:{legend:'臀大肌 · 落地缓冲', icon:'cuff', color:0xC46A4C} },
  legend:{ focus:'股四头肌 · 通过髌腱拉动胫骨', lesion:'', lesionT:'' },
  inflate:.002, painSize:.04,
  points:{
    pain:{s:'patella', end:'down', surface:{ant:1}, shift:{up:-.01}},
    ptLbl:{s:'patella', end:'down', shift:{up:-.025, ant:.012}},
    vmo:{s:'vastus_medialis_muscle', end:'down', band:.04},
    quadLbl:{s:'rectus_femoris_muscle', level:{bone:'femur', cun:9, div:19}},
    calfLbl:'medial_head_of_gastrocnemius',
    hipLbl:'gluteus_maximus_muscle',
  },
  painAt:'pain',
  views:{ front:FRONT, side:LATERAL, thigh:THIGH, leg:{target:{mix:['patella','tibia'], t:.5}, dir:{ant:.6, lat:.8, up:.1}, dist:.95}, hip:{target:{mix:['gluteus_maximus_muscle','femur'], t:.4}, dir:{ant:-.5, lat:.9, up:.1}, dist:1.05} },
  ACU:{ ST35:{code:'ST35', why:'位于髌腱外侧，局部取穴。'}, 'EX-LE4':{code:'EX-LE4', why:'位于髌腱内侧，与犊鼻夹住髌腱。'}, 'EX-LE2':{code:'EX-LE2', why:'鹤顶，位于髌骨上缘，膝前痛常用。'}, ST34:{code:'ST34', why:'足阳明经郄穴，在股四头肌上，急性痛常用。'} },
  GOALS:[
    {id:'load', n:'调整负荷', say:'先减跳跃，不是完全休息', why:'肌腱需要负荷才能变强；只是暂时减少跳跃、冲刺这些“弹簧式”动作，保留不痛的训练。', phase:0},
    {id:'iso', n:'先用等长收缩止痛', say:'绷住不动，痛会先降下来', why:'静蹲、伸膝绷住 30–45 秒，常在练完后让痛立刻减轻，方便继续训练。', phase:0},
    {id:'strong', n:'重量慢做，练强肌腱', say:'让肌腱重新变强', why:'慢速、较重的下蹲和伸膝训练，能让肌腱胶原重新排列、变得更结实。需要 12 周左右。', phase:1},
    {id:'spring', n:'恢复弹性，回到跳跃', say:'从跳绳到起跳，一步步来', why:'最后练“储能-释放”的弹跳动作，逐步回到原来的运动。', phase:2},
  ],
  goalsTitle:'按这个顺序，一步步修好它',
  goalsSub:'髌腱病是肌腱在反复跳跃负荷下的退变和修复不足，不是单纯的“发炎”。休息只能让痛暂时减轻，渐进负荷训练才能真正修好它。',
  escalate:'效果不好时：规范渐进负荷训练 3 个月以上仍无改善，再考虑冲击波、注射或手术评估。不建议激素注射（可能增加肌腱断裂风险）。',
  TX:[
    {id:'load', goal:'load', n:'减少跳跃，保留训练', who:'自己', tag:'common', target:'knee', label:'暂时少做跳跃', say:'暂时减少跳跃、冲刺和深蹲跳，其他训练照常；以第二天不加重为界。', home:'暂时减少跳跃和冲刺；以第二天早上不加重为界', pro:'负荷管理是基础；完全休息会让肌腱进一步失去耐受。'},
    {id:'iso', goal:'iso', n:'等长收缩（静蹲、伸膝绷住）', who:'自己', tag:'debate', target:'focus', label:'绷住不动 30–45 秒', say:'靠墙静蹲或坐姿伸膝，用中等力量绷住 30–45 秒，做 5 次，一天 2–3 次。', home:'靠墙静蹲或坐姿伸膝绷住 30–45 秒 × 5 次，一天 2–3 次', pro:'等长收缩的即时镇痛效果研究结论不一致，但安全、可作为训练起点。'},
    {id:'hsr', goal:'strong', n:'重量慢做训练', who:'自己', tag:'common', target:'focus', label:'慢下慢起，逐步加重', say:'深蹲、腿举、斜板深蹲：下 3 秒、上 3 秒，较重但能做完 3–4 组，每周 3 次。', home:'每周 3 次重量慢做的下蹲或腿举，下 3 秒、上 3 秒', pro:'重阻力慢速训练（HSR）与离心训练效果相当，满意度更高（Kongsgaard 2009）。'},
    {id:'manual', goal:'iso', n:'股四头肌放松', who:'治疗师', tag:'exp', target:'thigh', label:'放松这里，降低肌腱张力', say:'放松大腿前侧和外侧紧张的肌肉，降低肌腱受到的拉力。', pro:'软组织治疗作为辅助，单独使用证据有限。'},
    ACU_K('刺激髌腱两侧和大腿前侧的穴位，缓解疼痛。'),
    {id:'eswt', goal:'strong', n:'冲击波', who:'治疗师', tag:'debate', target:'knee', label:'冲击波作用区', say:'训练效果不理想时的辅助手段。', pro:'与训练合用的证据不一致；不单独使用。'},
    {id:'spring', goal:'spring', n:'弹跳与回归训练', who:'自己', tag:'common', target:'leg', label:'练“储能-释放”', say:'从跳绳、原地小跳，到起跳落地、变向跳，逐周加量。', home:'能做重量慢做而不痛后，开始跳绳和小跳', pro:'渐进负荷四阶段：等长 → 等张 → 储能释放 → 专项（Malliaras 2015）。'},
    {id:'landing', goal:'spring', n:'落地技术和全身分担', who:'治疗师', tag:'exp', target:'leg', label:'髋和小腿一起缓冲', say:'落地时屈髋、屈踝一起缓冲，不只靠膝盖。', pro:'髋、踝参与缓冲可减少膝关节伸肌的负荷峰值。'},
  ],
  defaults:{phase:0, acu:{ST35:true, 'EX-LE4':true, 'EX-LE2':false, ST34:true}, tx:{load:true, iso:true, hsr:true, manual:true, acu:true, eswt:false, spring:true, landing:false}},
  steps:{
    where:{title:'痛在髌骨正下方，一根手指就能按出来', sub:'起跳、落地、加速跑时痛；刚开始运动痛，热身后减轻，运动完或第二天又加重。',
      pro:[['common','典型：髌尖（髌骨下极）局部压痛，与负荷相关；单腿下蹲（尤其斜板）诱发疼痛。'],['common','多见于篮球、排球、跳跃项目的青年运动员。'],['common','鉴别：髌股疼痛（弥漫、髌骨周围）、髌下脂肪垫（伸直末端痛）、青少年 Sinding-Larsen 病。']],
      scene:{view:'front', skin:[.45,.9], bones:.5, pain:1, labels:[['pain','髌骨下方','pain']]}},
    what:{title:'髌腱把股四头肌的力量传到胫骨', sub:'它上接髌骨下缘，下接胫骨结节。痛通常就在它的起点，靠近髌骨的那一段。',
      pro:[['sure','髌腱病是腱病：胶原排列紊乱、基质增多、新生血管和神经长入；炎症细胞很少。'],['common','超声可见肌腱增厚、低回声和血流信号，但影像改变与疼痛不完全对应。'],['sure','3D 模型中髌腱没有单独建模，位置在髌骨下缘到胫骨结节之间。']],
      scene:{view:'side', skin:[.06,.5], bones:1, focus:1, labels:[['ptLbl','髌腱（模型中未单独建出）','target'],['vmo','股四头肌','focus']]}},
    why:{
      now:{title:'跳跃负荷增加得太快，肌腱跟不上', sub:'训练量、比赛密度突然增加，或场地变硬，肌腱一次次被“当弹簧用”，修复跟不上损耗。',
        scene:{view:'side', skin:[.06,.5], bones:1, focus:1, stripe:1, mode:'exercise', pain:1, labels:[['ptLbl','负荷超过耐受','pain']]}},
      normal:{title:'正常时，肌腱像弹簧一样储能、释放', sub:'起跳前被拉长储存能量，起跳时释放，让跳跃更省力。',
        scene:{view:'side', skin:[.06,.5], bones:1, focus:1, stripe:1, mode:'slow', labels:[['ptLbl','储能-释放','focus']]}},
      pro:[['common','跳跃频率和训练量的变化是最重要的危险因素。'],['common','肌腱的适应比肌肉慢得多，力量长得快、肌腱跟不上，是常见的过程。']]},
    goalsPro:[['common','渐进负荷训练是一线治疗；被动治疗只作辅助。'],['debate','等长收缩的即时镇痛效果研究结论不一致。']],
    planCite:'Malliaras 等《髌腱病：临床诊断、负荷管理和康复》（JOSPT 2015）；Kongsgaard 等 HSR 随机对照试验（2009）；国际肌腱病研讨会（ISTS）共识（2019）',
    home:{scene:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', glow:1, glowAll:true, labels:[['vmo','每天练','glow']]}, pro:[['common','训练中疼痛不超过 3 分（满分 10 分）、第二天早上不加重，就可以继续加量。'],['exp','用“单腿下蹲时的痛”作为每天的监测指标。']]},
    flags:{sub:'出现以下情况请尽快就医，或联系我。', items:['跳起落地时“啪”的一声，之后膝盖伸不直（肌腱断裂）', ...STD_FLAGS.slice(0,2), '规范训练 3 个月仍没有改善'],
      pro:STD_FLAGS_PRO, scene:{view:'front', skin:[.45,.9], bones:.5, pain:1}},
  },
  goalScenes:{
    load:{view:'front', skin:[.45,.9], bones:.5, pain:.8, labels:[['pain','先减跳跃','pain']]},
    iso:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, labels:[['vmo','绷住不动','focus']]},
    strong:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', labels:[['vmo','重量慢做','focus']]},
    spring:{view:'leg', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', sets:{calf:1, glut:.6}, labels:[['calfLbl','一起缓冲','cuff']]},
  },
  targetScenes:{
    knee:{view:'front', skin:[.45,.9], bones:.5, pain:.6, labels:[['pain','$label','focus']]},
    focus:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, stripe:1, mode:'exercise', glow:1, glowAll:true, labels:[['vmo','$label','glow']]},
    thigh:{view:'thigh', skin:[.06,.5], bones:.7, focus:1, glow:1, labels:[['quadLbl','$label','release']]},
    leg:{view:'leg', skin:[.06,.5], bones:.7, focus:.8, sets:{calf:1, glut:.6}, hl:['calf'], labels:[['calfLbl','$label','cuff']]},
    acu:{view:'front', skin:[.16,.8], bones:.4, acu:true},
  },
};

/* ───────── 髂胫束综合征 ───────── */
CASES.itbs = {
  id:'itbs', short:'髂胫束综合征', name:'髂胫束综合征', alias:'跑步时膝外侧痛，常被叫作“跑者膝”', side:'right',
  roles:{ focus:GMED, lesion:[] },
  sets:{ it:['iliotibial_tract','tensor_fasciae_latae'], glut:['gluteus_maximus_muscle'], vl:['vastus_lateralis_muscle'] },
  setStyle:{ it:{legend:'髂胫束、阔筋膜张肌', icon:'release', color:0xB0524A}, glut:{legend:'臀大肌', icon:'cuff', color:0xC46A4C}, vl:{legend:'股外侧肌', icon:'release', color:0xB97A63} },
  legend:{ focus:'臀中肌 · 单腿站时稳住骨盆', lesion:'', lesionT:'' },
  inflate:.002, painSize:.05,
  points:{
    pain:{s:'femur', end:'down', surface:{lat:1}, shift:{up:.03}},
    itLbl:{s:'iliotibial_tract', level:{bone:'femur', cun:6, div:19}},
    itKnee:{s:'femur', end:'down', surface:{lat:1}, shift:{up:.035, lat:.004}},
    hipLbl:'gluteus_medius_muscle',
    tflLbl:'tensor_fasciae_latae',
    vlLbl:{s:'vastus_lateralis_muscle', level:{bone:'femur', cun:10, div:19}},
  },
  painAt:'pain',
  views:{ side:LATERAL, itb:ITBV, hip:HIPV, front:FRONT },
  ACU:{ GB33:{code:'GB33', why:'膝阳关，正在股骨外上髁处，局部取穴。'}, GB34:{code:'GB34', why:'筋会，膝外侧痛常用。'}, GB31:{code:'GB31', why:'风市，在髂胫束后缘，循经取穴。'} },
  GOALS:[
    {id:'calm', n:'调整跑量', say:'先减量，不必完全停跑', why:'减少跑量和下坡、换成平路或骑车，让受刺激的组织安静下来。', phase:0},
    {id:'release', n:'放松周围的肌肉', say:'放松，但不去“拉长”髂胫束', why:'髂胫束本身非常坚韧，几乎拉不长；放松的是阔筋膜张肌、股外侧肌和臀部，降低张力。', phase:0},
    {id:'hip', n:'练强髋部', say:'臀中肌稳住骨盆', why:'单腿着地时骨盆不往一侧掉、膝盖不往里扣，膝外侧受到的压迫就小。', phase:1},
    {id:'run', n:'调整跑姿，逐步回到跑步', say:'步子小一点、快一点', why:'步频提高 5%–10%，步幅变小，髋和膝的内收减少，膝外侧负荷下降。', phase:2},
  ],
  goalsTitle:'按这个顺序，一步步修好它',
  goalsSub:'过去认为是髂胫束在股骨外上髁上反复“摩擦”；现在认为更多是膝屈 20–30° 时髂胫束把下方富含神经的脂肪组织压住了。所以重点是减压、练髋，而不是硬拉髂胫束。',
  escalate:'效果不好时：调整跑量和髋部训练 6–8 周仍无改善，考虑局部注射或进一步评估；手术很少需要。',
  TX:[
    {id:'mileage', goal:'calm', n:'减跑量、少跑下坡', who:'自己', tag:'common', target:'knee', label:'这里受压', say:'把跑量减到不痛的水平，暂时避开下坡和弯道；可以换骑车或游泳保持体能。', home:'暂时减跑量、不跑下坡；不痛的话可以骑车', pro:'下坡跑时膝屈角度正落在 20–30° 的受压区，负荷最大。'},
    {id:'ice', goal:'calm', n:'冷敷', who:'自己', tag:'exp', target:'knee', label:'冷敷这里', say:'跑完痛时冷敷膝外侧 10–15 分钟。', home:'跑后膝外侧痛时冷敷 10–15 分钟', pro:'短期缓解疼痛；证据有限。'},
    DRUG_K('NSAIDs 短期缓解疼痛；不建议用来“压住痛”继续跑。'),
    {id:'roll', goal:'release', n:'泡沫轴放松大腿外侧和臀部', who:'自己', tag:'debate', target:'it', label:'放松周围肌肉', say:'用泡沫轴滚阔筋膜张肌、股外侧肌和臀部，每处 1–2 分钟；膝外侧痛点本身不要使劲滚。', home:'泡沫轴滚大腿外侧肌肉和臀部，每处 1–2 分钟', pro:'泡沫轴可短期改善主观紧张感；髂胫束本身几乎不能被拉长或“滚松”。'},
    {id:'manual', goal:'release', n:'软组织放松', who:'治疗师', tag:'exp', target:'it', label:'放松这里', say:'放松阔筋膜张肌、臀部和股外侧肌，降低髂胫束的张力。', pro:'作为辅助手段，证据有限。'},
    ACU_K('刺激膝外侧和大腿外侧的穴位，缓解疼痛。'),
    {id:'hip', goal:'hip', n:'髋外展肌训练', who:'自己', tag:'common', target:'hip', label:'主要练这块', say:'侧卧抬腿、蚌式、侧向走、单腿站，逐步加阻力。', home:'每天做侧卧抬腿、蚌式和单腿站，各 2–3 组', pro:'髋外展肌力量训练是常用核心治疗，有中低质量证据支持。'},
    {id:'cadence', goal:'run', n:'提高步频 5%–10%', who:'自己', tag:'common', target:'knee', label:'步子小一点、快一点', say:'用手机节拍器，把每分钟步数提高 5%–10%，步子自然变小。', home:'跑步时步频提高 5%–10%（可用节拍器）', pro:'提高步频可减少髋内收和膝部负荷（Heiderscheit 2011 等生物力学研究）。'},
  ],
  defaults:{phase:0, acu:{GB33:true, GB34:true, GB31:true}, tx:{mileage:true, ice:true, drug:false, roll:true, manual:true, acu:true, hip:true, cadence:true}},
  steps:{
    where:{title:'痛在膝盖外侧，跑到一定距离就出现', sub:'常在跑了几公里后准时出现，越跑越痛，下坡更明显；停下就好，再跑又痛。',
      pro:[['common','典型：股骨外上髁处压痛；Noble 试验（膝屈约 30° 时按压外上髁诱发疼痛）阳性。'],['common','多见于长跑和骑行者；常与跑量骤增、下坡跑、髋外展肌无力有关。'],['common','鉴别：外侧半月板损伤（关节线痛、卡）、腘肌腱病、髌股疼痛。']],
      scene:{view:'side', skin:[.45,.9], bones:.5, pain:1, labels:[['pain','膝外侧痛','pain']]}},
    what:{title:'髂胫束是从髋部一直延伸到小腿的一条“厚筋膜带”', sub:'上端连着阔筋膜张肌和臀大肌，下端附着在胫骨外侧。经过膝外侧时，正好跨过股骨外上髁。',
      pro:[['sure','髂胫束是阔筋膜的增厚部分，抗拉强度很高，几乎不能被拉长。'],['common','它与股骨之间有富含血管和神经的脂肪组织，受压时疼痛。']],
      scene:{view:'itb', skin:[.06,.5], bones:.8, sets:{it:1, glut:.5}, hl:['it'], labels:[['itLbl','髂胫束','release'],['tflLbl','阔筋膜张肌','release'],['itKnee','经过股骨外上髁','pain']]}},
    why:{
      now:{title:'膝弯到 20–30° 时，髂胫束压住下面的敏感组织', sub:'跑步每一步落地时，膝盖正好弯在这个角度。跑量骤增、下坡、髋部无力，让压迫次数和压力都增加。',
        scene:{view:'side', skin:[.06,.5], bones:.9, sets:{it:1}, hl:['it'], pain:1, labels:[['itKnee','受压区','pain']]}},
      normal:{title:'正常时，臀部稳住骨盆，膝盖不往里扣', sub:'单腿着地时臀中肌收紧，骨盆保持水平，髂胫束张力适中。',
        scene:{view:'hip', skin:[.06,.5], bones:.8, focus:1, stripe:1, mode:'slow', labels:[['hipLbl','臀中肌稳住骨盆','focus']]}},
      pro:[['debate','“摩擦理论”与“压迫理论”仍有争论；尸体和影像研究更支持压迫下方脂肪组织的解释。'],['common','髋外展肌无力与跑步时髋内收增大有关，但因果关系证据有限。']]},
    goalsPro:[['common','减量、髋部训练和跑姿调整是主要的保守治疗。'],['debate','泡沫轴和拉伸髂胫束的作用有争议。']],
    planCite:'Baker & Fredericson《髂胫束综合征的康复》（2016）；Fairclough 等髂胫束解剖研究（2006）；Heiderscheit 等步频与跑步生物力学研究（2011）',
    home:{scene:{view:'hip', skin:[.06,.5], bones:.8, focus:1, stripe:1, mode:'exercise', glow:1, glowAll:true, labels:[['hipLbl','每天练','glow']]}, pro:[['common','重新开始跑时，从平路、短距离开始，以跑完和第二天不痛为界，逐周加量。'],['exp','先恢复跑量，再恢复速度和下坡。']]},
    flags:{sub:'出现以下情况请尽快就医，或联系我。', items:['膝盖肿起来，或有卡住、打软腿', ...STD_FLAGS.slice(0,2), '调整 6–8 周仍没有改善'],
      pro:STD_FLAGS_PRO, scene:{view:'side', skin:[.45,.9], bones:.5, pain:1}},
  },
  goalScenes:{
    calm:{view:'side', skin:[.3,.8], bones:.6, pain:.8, labels:[['pain','先减量','pain']]},
    release:{view:'itb', skin:[.06,.5], bones:.8, sets:{it:1, vl:.8}, hl:['it'], labels:[['tflLbl','放松周围肌肉','release']]},
    hip:{view:'hip', skin:[.06,.5], bones:.8, focus:1, stripe:1, mode:'exercise', labels:[['hipLbl','臀中肌','focus']]},
    run:{view:'itb', skin:[.2,.6], bones:.8, focus:.8, stripe:1, mode:'slow', sets:{it:.6}, labels:[['hipLbl','髋稳、步子小','focus']]},
  },
  targetScenes:{
    knee:{view:'side', skin:[.45,.9], bones:.5, pain:.6, labels:[['pain','$label','focus']]},
    it:{view:'itb', skin:[.06,.5], bones:.8, sets:{it:1, vl:.8, glut:.5}, hl:['it'], glow:1, labels:[['tflLbl','$label','release'],['vlLbl','股外侧肌','release']]},
    hip:{view:'hip', skin:[.06,.5], bones:.8, focus:1, stripe:1, mode:'exercise', glow:1, glowAll:true, labels:[['hipLbl','$label','glow']]},
    acu:{view:'side', skin:[.16,.8], bones:.4, acu:true},
  },
};
