// CloverModel authoring tools. Desktop Blockbench 5.2, runtime format v1.
(() => {
'use strict';
const fail = (ok, field) => { if (!ok) throw new Error(field); };
const finite = (v, min, max, label) => {
    fail(Number.isFinite(v) && v >= min && v <= max, label + ' 超出范围 ' + min + ' 至 ' + max);
    return v;
};
const idOf = s => {
    fail(typeof s === 'string' && /^[\p{L}\p{N}_-]{1,96}$/u.test(s) &&
        !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(s), '资源名称无效 ' + s);
    return s;
};
function checkName(name, label) {
    fail(typeof name === 'string' && name.trim() && !Object.hasOwn(Object.prototype,name)
        && !/[\x00-\x1f]/.test(name),label + ' 名称无效 ' + name);
}
function vec(data, n, label) {
    fail(Array.isArray(data) && data.length === n, label + ' 需要 ' + n + ' 个分量');
    return data.map(v => finite(v,-1e6,1e6,label));
}
function weights(map, valid) {
    const entries = Object.entries(map);
    fail(entries.length && entries.length <= 4,'顶点须绑定 1 至 4 根骨骼');
    let sum = 0;
    for (const [name,w] of entries) {
        fail(valid.has(name) && Number.isFinite(w) && w > 0,'骨骼或权重无效 ' + name);
        sum += w;
    }
    fail(Number.isFinite(sum) && sum > 0, '权重总和无效');
    return Object.fromEntries(entries.map(([name,w]) => [name,w/sum]));
}
// One stroke redistributes the remaining influence proportionally.
function stroke(map, bone, amount, valid) {
    finite(amount,0,1,'权重');
    const rest = Object.entries(map).filter(([name]) => name !== bone);
    if (!rest.length && amount === 0) throw new Error('无法移除最后一根骨骼');
    const total = rest.reduce((s,[,w]) => s+w,0);
    const next = amount < 1 ? Object.fromEntries(rest.map(([name,w]) => [name,w*(1-amount)/total])) : {};
    if (amount > 0) next[bone] = amount;
    return weights(next,valid);
}
function basis(type,t) {
    const s=1-t;
    if (type==='bilinear') return [s,t];
    if (type==='bezier') return [s*s*s,3*t*s*s,3*t*t*s,t*t*t];
    fail(type==='spline','未知曲面类型 '+type);
    return [-.5*t*s*s,1-2.5*t*t+1.5*t*t*t,.5*t+2*t*t-1.5*t*t*t,-.5*t*t*s];
}
function surfacePoint(p,u,v) {
    const a=basis(p.type,u), b=basis(p.type,v), xyz=[0,0,0], w=Object.create(null);
    b.forEach((by,y)=>a.forEach((ax,x)=>p.control[y*a.length+x].forEach((n,k)=>xyz[k]+=n*ax*by)));
    p.corners.forEach((m,i)=>{
        const f=(i%2?u:1-u)*(i>=2?v:1-v);
        for(const [name,n] of Object.entries(m)) if(f) w[name]=(w[name]||0)+n*f;
    });
    return {xyz,weights:w,uv:[p.uv[0]+(p.uv[2]-p.uv[0])*u,p.uv[1]+(p.uv[3]-p.uv[1])*v]};
}
function patch(spec,points,bind,bones) {
    const n=basis(spec.type,0).length;
    fail(spec.keys.length===n*n && new Set(spec.keys).size===n*n && Object.keys(points).length===n*n,
        '控制网拓扑已变动，请恢复控制点或转普通网格');
    for(const k of ['u','v']) fail(Number.isInteger(spec[k]) && spec[k]>=1 && spec[k]<=128,'细分 '+k+' 须为 1 至 128 整数');
    const corners=[0,n-1,n*(n-1),n*n-1].map(i=>weights(bind[spec.keys[i]],bones));
    fail(new Set(corners.flatMap(Object.keys)).size<=4,'整张曲面的四角最多涉及 4 根骨骼');
    return {type:spec.type,u:spec.u,v:spec.v,uv:vec(spec.uv,4,'曲面 UV'),corners,
        control:spec.keys.map(key=>vec(points[key],3,'控制点 '+key))};
}
function addMesh(out,points,bind,faces,bones) {
    const index=new Map();
    for(const face of faces) {
        const keys=face.keys;
        fail([3,4].includes(keys.length) && new Set(keys).size===keys.length,'网格仅支持三角形和四边形');
        const ids=keys.map(key=>{
            const uv=vec(face.uv[key],2,'UV '+key), token=JSON.stringify([key,uv]);
            if(!index.has(token)) {
                index.set(token,out.vertices.length);
                out.vertices.push({xyz:vec(points[key],3,'顶点 '+key),uv,weights:weights(bind[key],bones)});
            }
            return index.get(token);
        });
        // Mirroring X for Bedrock changes the winding.
        out[ids.length===3?'triangles':'quads'].push([ids[0],...ids.slice(1).reverse()]);
    }
}
function checkSkeleton(bones) {
    fail(bones.length && bones.length<=2048,'骨骼需要 1 至 2048 根');
    const parents=new Map(), sites=new Set();
    for(const b of bones) {
        checkName(b.name,'骨骼');
        fail(!parents.has(b.name),'骨骼重复 '+b.name);
        parents.set(b.name,b.parent);
        vec(b.pivot,3,b.name+'.pivot');
        for(const [name,value] of Object.entries(b.locators||{})) {
            checkName(name,'挂点');
            const key=b.name+'.'+name;
            fail(!sites.has(key),'重复挂点 '+key);
            sites.add(key);
            vec(value,3,key);
        }
    }
    for(const key of parents.keys()) {
        const chain=new Set();
        for(let k=key;k!==undefined;k=parents.get(k)) {
            fail(parents.has(k) && !chain.has(k),'父骨骼缺失或循环 '+k);
            chain.add(k);
        }
    }
    return sites;
}
const isBreath=fx=>fx.type==='dynamic_mesh' && ['flame_breath','ice_breath'].includes(fx.generator);
function preset(kind) {
    const common={version:1,locator:'',duration:20,fadeIn:0,fadeOut:3,opacity:1};
    if(kind==='particles') return {...common,type:kind,count:48,lifetime:12,width:.18,
        velocity:[0,2,0],acceleration:[0,0,0],gravity:6,spread:3,drag:1,
        color:'#fffbd6',endColor:'#ff742e',blend:'additive'};
    fail(['ice_breath','flame_breath'].includes(kind),'未知吐息类型');
    return {...common,type:'dynamic_mesh',generator:kind,direction:[0,0,-1],length:8,
        startRadius:.15,endRadius:1.5,colors:kind==='ice_breath'?
            ['#f4ffff','#64eeff','#236cf5']:['#fff6db','#ff9b1b','#ff3809']};
}
function checkTrack(track,limit,field) {
    const fx=track.effect;
    finite(track.start,0,limit,field+' 起点');
    fail(track.start<limit,field+' 起点须早于动作或周期末尾');
    fail(fx.version===1 && fx.type!=='timeline',field+' 只接受 v1 单项特效');
    if(!isBreath(fx) && fx.type!=='particles' && fx.duration===undefined) return;
    finite(fx.duration,isBreath(fx)?2:1,12000,field+' 时长');
    finite(fx.fadeIn??0,0,fx.duration,field+' 淡入');
    finite(fx.fadeOut??0,0,fx.duration,field+' 淡出');
    finite(fx.opacity??1,0,1,field+' 不透明度');
    const color=c=>fail(/^#[0-9a-f]{6}$/i.test(c),field+' 颜色须为 #RRGGBB');
    if(isBreath(fx)) {
        fail(Math.hypot(...vec(fx.direction,3,field+' 方向'))>1e-8,field+' 方向不可为零');
        finite(fx.length,.25,128,field+' 长度');
        finite(fx.endRadius,.001,32,field+' 终点半径');
        finite(fx.startRadius,.001,fx.endRadius,field+' 起点半径');
        fail(Array.isArray(fx.colors) && fx.colors.length===3,field+' 需要三层颜色');
        fx.colors.forEach(color);
    } else if(fx.type==='particles') {
        finite(fx.count,1,512,field+' 粒子数');
        fail(Number.isInteger(fx.count),field+' 粒子数必须是整数');
        finite(fx.width,.001,256,field+' 粒径');
        finite(fx.lifetime,.25,1200,field+' 寿命');
        finite(fx.gravity,-256,256,field+' 重力');
        finite(fx.spread,0,128,field+' 扩散');
        finite(fx.drag,0,50,field+' 阻力');
        vec(fx.velocity,3,field+' 速度'); vec(fx.acceleration,3,field+' 加速度');
        color(fx.color); color(fx.endColor);
    }
}
function checkCycle({period,loops},name) {
    finite(period,1,12000,name+' 周期');
    finite(loops,1,100,name+' 循环次数');
    fail(Number.isInteger(loops) && period*loops<=12000,name+' 循环次数须为整数，总时长不能超过 12000 tick');
}
function localTime(track,combo,tick) {
    if(tick<0 || (combo && tick>=combo.period*combo.loops)) return -1;
    const t=(combo?tick%combo.period:tick)-track.start;
    return t>=0 && t<track.effect.duration?t:-1;
}
// Randomness belongs to the burst, never to the render frame. Scrubbing is reversible.
function particleSample(fx,random,tick) {
    const age=tick-Math.max(0,fx.duration-fx.lifetime)*(random[3]+1)/2;
    const f=age/fx.lifetime;
    if(f<0 || f>=1) return null;
    const t=age/20, dt=fx.drag?-Math.expm1(-fx.drag*t)/fx.drag:t;
    const acc=fx.drag?(t-dt)/fx.drag:t*t/2;
    const xyz=fx.velocity.map((v,i)=>(v+random[i]*fx.spread)*dt+(fx.acceleration[i]-(i===1?fx.gravity:0))*acc);
    return {xyz,f,alpha:1-f*f,size:fx.width*(1+.4*random[4])*(1-.6*f),angle:Math.PI*random[5]};
}
function filesFor(scene) {
    const {id,bones,mesh,textures,animations,tracks}=scene;
    idOf(id);
    const sites=checkSkeleton(bones), names=new Set(bones.map(b=>b.name));
    const base='models/'+id+'/', files=new Map();
    function write(key,obj) {
        fail(!files.has(key),'重复文件 '+key);
        const text=JSON.stringify(obj,(k,v)=>{
            if(typeof v==='number') finite(v,-1e9,1e9,key+' '+k);
            return v;
        },2);
        fail(new TextEncoder().encode(text).length<=16777216,key+' 超过 16 MiB');
        files.set(key,text+'\n');
    }
    fail(textures.length>0 && textures.length<=32,'需要 1 至 32 张 PNG 贴图');
    const cfg={version:1,revision:'1',geometry:'model.geo.json',texture:'textures/0.png',
        scale:finite(scene.scale,.001,64,'scale'),radius:finite(scene.radius,.001,512,'radius'),
        animations:Object.create(null),states:Object.create(null),events:Object.create(null),
        materials:{},boneMaterials:Object.create(null)};
    textures.forEach((bytes,i)=>{
        fail(bytes.length<=16777216 && bytes.length>=24 && bytes[0]===137 && bytes[1]===80,'贴图 '+i+' 不是有效 PNG');
        files.set(base+'textures/'+i+'.png',bytes);
    });
    for(const [name,index] of Object.entries(scene.materials)) {
        fail(names.has(name) && textures[index], '材质绑定无效 '+name);
        if(index===0) continue;
        cfg.materials['tex'+index]={texture:'textures/'+index+'.png'};
        cfg.boneMaterials[name]='tex'+index;
    }
    if(mesh.vertices.length || mesh.patches.length) {
        fail(textures[scene.skin],'网格贴图不存在');
        cfg.skin='textures/'+scene.skin+'.png';
        cfg.mesh='meshes/skin.mesh.json';
        write(base+cfg.mesh,{version:1,...mesh});
    }
    write(base+cfg.geometry,{format_version:'1.12.0','minecraft:geometry':[{
        description:{identifier:'geometry.'+id,texture_width:scene.width,texture_height:scene.height},bones
    }]});
    const lookup=new Map();
    fail(animations.length<=512,'动作超过 512 个');
    animations.forEach(({name,clip,uuid},i)=>{
        checkName(name,'动作');
        const alias=name.split('.').pop();
        checkName(alias,'动作别名');
        fail(!Object.hasOwn(cfg.states,alias),'重复动作别名 '+alias);
        finite(clip.animation_length,.0001,3600,name+' 时长（秒）');
        for(const bone of Object.keys(clip.bones||{})) fail(names.has(bone),name+' 缺少骨骼 '+bone);
        const file='animations/'+String(i+1).padStart(3,'0')+'.animation.json';
        cfg.animations[name]=file;
        cfg.states[alias]=name;
        lookup.set(uuid,{name,clip});
        write(base+file,{format_version:'1.8.0',animations:{[name]:clip}});
    });
    if(scene.idle) {
        fail(lookup.has(scene.idle),'待机动作已删除');
        cfg.states.idle=lookup.get(scene.idle).name;
    }
    fail(!animations.length || cfg.states.idle,'请选择待机动作或将一个动作命名为 idle');
    const groups=new Map();
    for(const [uuid,combo] of Object.entries(scene.timelines||{})) {
        const anim=lookup.get(uuid);
        fail(anim,'组合时间轴的动作已删除');
        const {period,loops}=combo;
        checkCycle(combo,anim.name);
        groups.set(uuid,{version:1,type:'timeline',duration:period,loops,tracks:[]});
    }
    tracks.forEach((track,index)=>{
        const anim=lookup.get(track.animation), field='时间轴第 '+(index+1)+' 项';
        fail(anim,field+' 的动作不存在');
        const {name,clip}=anim;
        const label=idOf(id+'_fx_'+(index+1));
        const group=groups.get(track.animation);
        checkTrack(track,Math.min(group?.duration??Infinity,clip.animation_length*20),field);
        const fx={...track.effect};
        if(group) fail(track.start+fx.duration<=group.duration+1e-6,field+' 超出组合周期，请延长周期或缩短轨道');
        for(const p of [fx.locator,fx.end]) if(p) fail(sites.has(p),field+' 挂点不存在 '+p);
        if(track.texture) {
            const tex=scene.textureIds.indexOf(track.texture);
            fail(tex>=0,field+' 贴图已删除');
            fx.texture='@/'+base+'textures/'+tex+'.png';
        }
        write('effects/'+label+'.json',fx);
        const events=group?.tracks || (cfg.events[name]??=[]);
        fail(events.length<32,name+' 超过 32 个事件');
        events.push({start:track.start,effect:label,when:track.when||'true'});
    });
    for(const [uuid,group] of groups) {
        const name=lookup.get(uuid).name;
        fail(group.tracks.length,name+' 组合时间轴没有轨道');
        const label=idOf(id+'_combo_'+(animations.findIndex(a=>a.uuid===uuid)+1));
        write('effects/'+label+'.json',group);
        cfg.events[name]=[{start:0,effect:label,when:'true'}];
    }
    write(base+'model.json',cfg);
    return files;
}

// Install into an existing multi-model workspace without ever replacing an existing path.
// Publish the descriptor last so a concurrent reload cannot discover a partial model.
function appendPack(fs,path,root,stage,id,files) {
    const made=[], written=[];
    const model=path.join(root,'models',id);
    function directory(dir) {
        if(!fs.existsSync(dir)) { fs.mkdirSync(dir); made.push(dir); }
        const st=fs.lstatSync(dir);
        fail(!st.isSymbolicLink() && st.isDirectory(),'非普通目录 '+dir);
    }
    try {
        directory(root);
        directory(path.join(root,'models'));
        fail(!fs.existsSync(model),'目标模型已存在 '+id);
        fs.mkdirSync(model); made.push(model);
        for(const key of files.keys()) {
            const parts=key.split('/');
            let dir=root;
            for(const part of parts.slice(0,-1)) {
                dir=path.join(dir,part);
                directory(dir);
            }
            const dest=path.join(root,key);
            fail(!fs.existsSync(dest),'已有同名资源 '+key);
            fs.copyFileSync(path.join(stage,key),dest,fs.constants.COPYFILE_EXCL);
            written.push(dest);
        }
    } catch(e) {
        for(const file of written.reverse()) fs.unlinkSync(file);
        for(const dir of made.reverse()) if(!fs.readdirSync(dir).length) fs.rmdirSync(dir);
        throw e;
    }
}
// Standalone overwrite requires a matching, completely unmodified manifest.
function publish(fs,path,crypto,folder,scene,verify,update,append=false) {
    const files=filesFor(scene);
    const root=path.join(folder,'CloverModel'), stamp='.clover-author.json';
    const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
    const stage=fs.mkdtempSync(path.join(folder,'.clover-'));
    let backup;
    try {
        const manifest={id:scene.id,version:1,files:{}};
        for(const [key,data] of files) {
            const file=path.join(stage,key);
            fs.mkdirSync(path.dirname(file),{recursive:true});
            fs.writeFileSync(file,data,{flag:'wx'});
            manifest.files[key]=hash(data);
            fail(hash(fs.readFileSync(file))===manifest.files[key],key+' 回读不一致');
        }
        const result=verify(stage,scene.id);
        if(append) {
            appendPack(fs,path,root,stage,scene.id,files);
            return {root,result};
        }
        fs.writeFileSync(path.join(stage,stamp),JSON.stringify(manifest),{flag:'wx'});
        if(fs.existsSync(root)) {
            fail(update && !fs.lstatSync(root).isSymbolicLink(),'目标已存在，请选择空目录或启用备份更新');
            const marker=path.join(root,stamp);
            fail(fs.existsSync(marker) && fs.lstatSync(marker).isFile(),'拒绝覆盖非本插件生成的资源目录');
            const old=JSON.parse(fs.readFileSync(marker,'utf8'));
            fail(old.version===1 && old.id===scene.id,'拒绝覆盖其他模型');
            const seen=new Set();
            function inspect(dir) {
                for(const entry of fs.readdirSync(dir,{withFileTypes:true})) {
                    const file=path.join(dir,entry.name);
                    if(entry.isDirectory()) { inspect(file); continue; }
                    if(file===marker) continue;
                    const key=path.relative(root,file).split(path.sep).join('/');
                    fail(entry.isFile() && Object.hasOwn(old.files,key) && hash(fs.readFileSync(file))===old.files[key],
                        '检测到非导出文件或手动改动，拒绝覆盖 '+key);
                    seen.add(key);
                }
            }
            inspect(root);
            fail(seen.size===Object.keys(old.files).length,'原有资源不完整');
            backup=stage+'.previous';
            fs.renameSync(root,backup);
        }
        try { fs.renameSync(stage,root); }
        catch(e) { if(backup) fs.renameSync(backup,root); throw e; }
        return {root,backup,result};
    } finally {
        if(fs.existsSync(stage)) fs.rmSync(stage,{recursive:true,force:true});
    }
}
const path=require('path');
const api={preset,particleSample,localTime,weights,stroke,patch,surfacePoint,addMesh,checkSkeleton,filesFor,publish,javaCheck};
if(typeof Blockbench==='undefined') { module.exports=api; return; }

const tools=[], props=[], Buffer=require('buffer').Buffer;
const settingsFor=()=>Project.clover_model || (Project.clover_model={});
const active=()=>!!Project && ['free','bedrock'].includes(Format.id);
const nameMap=()=>new Map(Group.all.filter(g=>g.export!==false).map(g=>[g.uuid,g.name]));
function textureSize(t) {
    return Format.per_texture_uv_size ? [t.getUVWidth(),t.getUVHeight()] : [Project.texture_width,Project.texture_height];
}
function pointMap(mesh) {
    const r=new THREE.Euler(...mesh.rotation.map(a=>a*Math.PI/180),mesh.mesh.rotation.order);
    const result={};
    for(const [key,p] of Object.entries(mesh.vertices)) {
        const v=new THREE.Vector3(...p).applyEuler(r).add(new THREE.Vector3(...mesh.origin));
        result[key]=[-v.x,v.y,v.z];
    }
    return result;
}
function bindings(mesh,groups) {
    const map={};
    for(const key of Object.keys(mesh.vertices)) {
        const links=mesh.clover_weights?.[key] || {[mesh.parent.uuid]:1};
        map[key]=Object.fromEntries(Object.entries(links).map(([uid,w])=>{
            fail(groups.has(uid),mesh.name+' 顶点 '+key+' 引用已删除的骨骼');
            return [groups.get(uid),w];
        }));
    }
    return map;
}
function collect(id) {
    fail(active(),'请打开通用模型或基岩版实体工程');
    const cfg=settingsFor(), groups=nameMap(), textures=Texture.all.slice();
    fail(cfg.version===undefined || cfg.version===1,'无法读取此版本的 CloverModel 工程');
    fail(textures.length,'请先导入 PNG 贴图');
    const [width,height]=textureSize(textures[0]);
    const mesh={vertices:[],triangles:[],quads:[],patches:[]},materials=Object.create(null);
    const names=new Set(groups.values()), bones=[];
    let skin=-1;
    function material(face) {
        const tex=face.getTexture();
        const idx=tex ? textures.indexOf(tex) : (textures.length===1?0:-1);
        fail(idx>=0,'没有指定贴图或引用了已删除的贴图');
        return idx;
    }
    for(const e of Outliner.elements) {
        if(!e.export) continue;
        fail(groups.has(e.parent.uuid),e.name+' 须放在已导出的骨骼组内');
        fail(e instanceof Cube || e instanceof Mesh || e instanceof Locator,'不支持的元素 '+e.name+' ('+e.type+')');
    }
    for(const g of Group.all) {
        if(!groups.has(g.uuid)) continue;
        const b={name:g.name,pivot:[-g.origin[0],g.origin[1],g.origin[2]],
            rotation:[-g.rotation[0],-g.rotation[1],g.rotation[2]],cubes:[],locators:Object.create(null)};
        if(g.parent instanceof Group) b.parent=g.parent.name;
        for(const child of g.children) {
            if(!child.export) continue;
            if(child instanceof Cube) {
                const cube=Codecs.bedrock.compileCube(child,b);
                for(const face of Object.values(child.faces)) {
                    if(face.texture===null) continue;
                    fail(!face.rotation,child.name+' 含旋转 UV，请先展平');
                    const idx=material(face);
                    fail(materials[g.name]===undefined || materials[g.name]===idx,g.name+' 包含多张方块贴图，请按材质拆分骨骼');
                    materials[g.name]=idx;
                }
                const [w,h]=textureSize(textures[materials[g.name]??0]);
                if(w!==width || h!==height) {
                    fail(!child.box_uv,child.name+' 盒式 UV 要求相同的贴图 UV 尺寸');
                    for(const f of Object.values(cube.uv)) for(const field of ['uv','uv_size']) {
                        f[field][0]*=width/w; f[field][1]*=height/h;
                    }
                }
                b.cubes.push(cube);
            } else if(child instanceof Locator) {
                fail(!Object.hasOwn(b.locators,child.name),g.name+' 重复挂点 '+child.name);
                const [x,y,z]=child.position;
                b.locators[child.name]=[-x,y,z];
            } else if(child instanceof Mesh) {
                const points=pointMap(child), bind=bindings(child,groups);
                const faces=Object.values(child.faces).map(f=>{
                    const idx=material(f);
                    fail(skin===-1 || skin===idx,child.name+' 全部蒙皮网格须使用同一张贴图');
                    skin=idx;
                    const [w,h]=textureSize(textures[idx]);
                    const uv=Object.fromEntries(Object.entries(f.uv).map(([k,[u,v]])=>[k,[u/w,v/h]]));
                    return {keys:f.getSortedVertices(),uv};
                });
                fail(faces.length,child.name+' 没有网格面');
                if(child.clover_patch?.type) mesh.patches.push(patch(child.clover_patch,points,bind,names));
                else addMesh(mesh,points,bind,faces,names);
            }
        }
        bones.push(b);
    }
    const animations=Animation.all.map(a=>{
        for(const [uid,animator] of Object.entries(a.animators)) {
            if(!animator.keyframes.length) continue;
            fail(groups.has(uid) && !animator.rotation_global,a.name+' 请仅使用骨骼局部动画，特效请用 Clover 时间轴');
        }
        const clip=AnimationCodec.codecs.bedrock.compileAnimation(a);
        clip.bones??={};
        clip.animation_length??=a.getMaxLength();
        return {uuid:a.uuid,name:a.name,clip};
    });
    return {id,width,height,mesh,bones,materials,skin,animations,idle:cfg.idle,tracks:cfg.tracks||[],timelines:cfg.timelines||{},
        scale:cfg.scale??1,radius:cfg.radius??16,textureIds:textures.map(t=>t.uuid),
        textures:textures.map(t=>{
            fail(!t.error && t.width>0 && t.height>0 && t.width<=4096 && t.height<=4096,'贴图尚未加载或超限 '+t.name);
            return Buffer.from(t.getBase64(),'base64');
        })};
}
function createPatch(g,type,u,v,width,height,texture,plane='xy') {
    fail(g && texture,'请选择骨骼和贴图');
    const n=basis(type,0).length, m=new Mesh({name:'Clover_'+type,vertices:{},origin:g.origin.slice()});
    const keys=[],uv={};
    const [tw,th]=textureSize(texture);
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
        const x=i/(n-1), y=j/(n-1), a=x*width,b=(.5-y)*height;
        const [key]=m.addVertices(plane==='xz'?[a,0,-b]:[a,b,0]);
        keys.push(key); uv[key]=[tw*x,th*y];
        if(i && j) {
            const k=keys.length-1;
            const f=[keys[k-n-1],keys[k-n],keys[k],keys[k-1]];
            m.addFaces(new MeshFace(m,{vertices:f,texture:texture.uuid,uv:Object.fromEntries(f.map(k=>[k,uv[k]]))}));
        }
    }
    m.clover_patch={keys,type,u,v,uv:[0,0,1,1]};
    m.addTo(g).init();
    return m;
}
// Bake a control cage to an ordinary editable mesh, retaining UVs and interpolated weights.
function bake(m) {
    const spec=m.clover_patch;
    fail(spec?.type,'请选中一张 Clover 曲面');
    const groups=nameMap(), inverse=new Map(Array.from(groups,([uid,name])=>[name,uid]));
    const local=patch(spec,m.vertices,bindings(m,groups),new Set(groups.values()));
    const texture=Object.values(m.faces)[0].getTexture() || Texture.all[0];
    fail(texture,'请选择蒙皮贴图');
    const [w,h]=textureSize(texture), keys=[], uv={}, links={};
    m.vertices={}; m.faces={}; m.seams={};
    for(let j=0;j<=local.v;j++) for(let i=0;i<=local.u;i++) {
        const v=surfacePoint(local,i/local.u,j/local.v);
        const [key]=m.addVertices(v.xyz), k=keys.length;
        keys.push(key); uv[key]=[w*v.uv[0],h*v.uv[1]];
        links[key]=Object.fromEntries(Object.entries(v.weights).map(([name,value])=>[inverse.get(name),value]));
        if(i && j) {
            const face=[keys[k-local.u-2],keys[k-local.u-1],keys[k],keys[k-1]];
            m.addFaces(new MeshFace(m,{vertices:face,texture:texture.uuid,uv:Object.fromEntries(face.map(k=>[k,uv[k]]))}));
        }
    }
    m.clover_patch={}; m.clover_weights=links;
    delete Project.mesh_selection[m.uuid];
    Canvas.updateView({elements:[m],element_aspects:{geometry:true,uv:true,faces:true},selection:true});
}
function setWeights(m,keys,bone,amount,radius=0) {
    fail(keys.length,'请在顶点模式选择要绘制的顶点');
    const valid=new Set(nameMap().keys()), next=structuredClone(m.clover_weights||{});
    fail(valid.has(bone),'请选择骨骼');
    const spec=m.clover_patch;
    const candidates=spec?.type ? [0,Math.sqrt(spec.keys.length)-1,spec.keys.length-Math.sqrt(spec.keys.length),spec.keys.length-1].map(i=>spec.keys[i]) : Object.keys(m.vertices);
    let count=0;
    const selected=new Set(keys);
    for(const key of candidates) {
        const pos=m.vertices[key];
        let strength=selected.has(key)?1:0;
        if(!strength && radius>0) for(const centre of keys) {
            const p=m.vertices[centre];
            strength=Math.max(strength,1-Math.hypot(p[0]-pos[0],p[1]-pos[1],p[2]-pos[2])/radius);
        }
        if(strength<=0) continue;
        const prev=next[key]||{[m.parent.uuid]:1};
        const w=prev[bone]||0;
        if(w===0 && amount===0) continue;
        next[key]=stroke(prev,bone,w+(amount-w)*strength,valid);
        count++;
    }
    fail(count,'没有可修改的顶点。曲面请选四角，或先转普通网格');
    if(spec?.type) fail(new Set(candidates.flatMap(k=>Object.keys(next[k]||{[m.parent.uuid]:1}))).size<=4,'曲面四角最多共用 4 根骨骼');
    m.clover_weights=next;
    return count;
}
function addLocator(group,name,xyz) {
    checkName(name,'挂点');
    fail(!group.children.some(x=>x instanceof Locator && x.name===name),'挂点重名 '+name);
    return new Locator({name,position:vec(xyz,3,'挂点位置')}).addTo(group).init();
}
function javaCheck(folder,id,exec,dir) {
    // JDK 8 on Windows may corrupt non-ASCII classpath arguments. Pass the working
    // directory to the OS and send resource paths as UTF-8 through stdin instead.
    const cp=['checker.jar','gson.jar'].join(path.delimiter);
    try {
        const out=exec('java',['-Djava.awt.headless=true','-Dfile.encoding=UTF-8','-cp',cp,'dev.clover.CheckPack'],
            {cwd:dir,input:JSON.stringify([path.resolve(folder),id]),encoding:'utf8',windowsHide:true,timeout:60000,stdio:['pipe','pipe','pipe']});
        return JSON.parse(out);
    } catch(e) {
        throw new Error('Java 回读失败，请确认 Java 8 和两个配套 JAR 可用。\n'+(e.stderr||e.message).slice(0,850));
    }
}
function exportPack(id,mode) {
    const scene=collect(id);
    filesFor(scene);
    const folder=Blockbench.pickDirectory({title:'选择输出父目录，将生成 CloverModel 子目录'});
    if(!folder) return;
    const fs=require('fs',{scope:folder,message:'仅写入导出的模型资源和备份'});
    const child=require('child_process',{message:'仅调用本机 Java 回读刚生成的资源包'});
    fail(fs && child,'未获得写入或 Java 回读权限');
    const dir=path.dirname(Plugins.registered.clovermodel.path);
    const {root,backup,result:r}=publish(fs,path,require('crypto'),folder,scene,
        (stage,key)=>javaCheck(stage,key,child.execFileSync,dir),mode==='update',mode==='append');
    Blockbench.showMessageBox({title:'CloverModel · 导出并回读成功',
        message:root+'\n\n'+r.bones+' 根骨骼 · '+Object.keys(r.actions).length+' 个动作 · '+r.triangles+' 个蒙皮三角形'+
            (backup?'\n\n旧版保存在 '+backup:'')+'\n\n/cm reload model '+id});
}

// Keep the source cage editable. The preview is transient and never enters the outliner.
let preview;
function stopPreview() {
    if(!preview) return;
    const p=preview;
    preview=null;
    cancelAnimationFrame(p.frame);
    for(const [object,visible] of p.hidden) object.visible=visible;
    const maps=new Set();
    for(const o of p.items) {
        o.removeFromParent();
        if(!o.isSprite) o.geometry.dispose();
        if(o.material.map) maps.add(o.material.map);
        o.material.dispose();
    }
    for(const map of maps) map.dispose();
}
function posed(xyz,bind,map) {
    const out=new THREE.Vector3();
    for(const [name,w] of Object.entries(bind)) {
        const g=map.get(name);
        const local=new THREE.Vector3(-xyz[0]-g.origin[0],xyz[1]-g.origin[1],xyz[2]-g.origin[2]);
        out.addScaledVector(g.mesh.localToWorld(local),w);
    }
    return out;
}
// The editor uses three animated shells. The Forge renderer adds volumetric UVW and view-dependent edges.
function breathPreview(add,fx,unit) {
    const rings=24,sides=12, indices=[];
    for(let i=0;i<rings;i++) for(let j=0;j<sides;j++) {
        const a=i*sides+j,b=i*sides+(j+1)%sides;
        indices.push(a,b,a+sides,b,b+sides,a+sides);
    }
    const layers=fx.colors.map((_,i)=>{
        const geo=new THREE.BufferGeometry();
        geo.setIndex(indices);
        geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array((rings+1)*sides*3),3));
        const o=add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.FrontSide})));
        o.frustumCulled=false; o.renderOrder=3-i;
        return o;
    });
    const axis=new THREE.Vector3(0,0,1), direction=new THREE.Vector3();
    const smooth=v=>v*v*(3-2*v);
    return (t,origin,alpha)=>{
        const rise=Math.min(1,t/Math.min(6,fx.duration*.4));
        const decay=smooth(Math.max(0,1-(fx.duration-t)/Math.min(8,fx.duration*.4)));
        const reach=fx.length*unit*rise*(2-rise), tail=reach*.73*decay;
        const scale=(.14+.86*rise)*(1-.32*decay)*unit;
        direction.set(-fx.direction[0],fx.direction[1],fx.direction[2]).normalize();
        layers.forEach((o,k)=>{
            o.visible=t>=0;
            if(!o.visible) return;
            o.position.copy(origin).addScaledVector(direction,tail);
            o.quaternion.setFromUnitVectors(axis,direction);
            o.material.color.set(fx.colors[k]);
            o.material.opacity=alpha*(1-decay)*smooth(Math.min(1,rise*3))*[.98,.58,.34][k];
            const pos=o.geometry.attributes.position;
            for(let i=0;i<=rings;i++) {
                const p=i/rings, cap=Math.max(0,(p-.73)/.27)*Math.PI/2;
                const s=cap ? .73+.27*Math.sin(cap) : p;
                const r=scale*[.54,.80,1][k]*Math.cos(cap)*
                    (fx.startRadius+(fx.endRadius-fx.startRadius)*Math.min(1,p/.765)**1.27);
                for(let j=0;j<sides;j++) {
                    const angle=2*Math.PI*j/sides;
                    const wobble=1+.11*s*Math.sin(s*14+3*angle-t*.5+k)+.06*s*Math.sin(s*25-2*angle-t*.34);
                    pos.setXYZ(i*sides+j,r*wobble*Math.cos(angle),r*wobble*Math.sin(angle),s*(reach-tail)*[.82,.94,1][k]);
                }
            }
            pos.needsUpdate=true;
        });
    };
}
function particlePreview(add,fx,tex,unit) {
    let seed=3721;
    const pool=[];
    let map=null;
    const color=new THREE.Color(),end=new THREE.Color();
    return (t,origin,alpha,budget)=>{
        const count=t<0?0:Math.min(fx.count,budget.left);
        budget.left-=count;
        while(pool.length<count) {
            const random=Array.from({length:6},()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648)-1);
            if(tex && !map) map=previewTexture(tex);
            const mat=new THREE.SpriteMaterial({map,transparent:true,depthWrite:false});
            pool.push({random,obj:add(new THREE.Sprite(mat))});
        }
        color.set(fx.color); end.set(fx.endColor);
        pool.forEach(({random,obj},i)=>{
            const sample=i<count && particleSample(fx,random,t);
            obj.visible=!!sample;
            if(!sample) return;
            const {xyz,f,size,angle}=sample;
            obj.position.set(-xyz[0],xyz[1],xyz[2]).multiplyScalar(unit).add(origin);
            obj.scale.setScalar(size*unit);
            obj.material.color.copy(color).lerp(end,f);
            obj.material.rotation=angle;
            obj.material.opacity=alpha*sample.alpha;
            obj.material.blending=fx.blend==='additive'?THREE.AdditiveBlending:THREE.NormalBlending;
        });
    };
}
function startPreview(heat='',draft,cached) {
    stopPreview();
    const data=cached?{...cached}:collect(settingsFor().id||'preview');
    if(draft) Object.assign(data,draft);
    filesFor(data);
    const map=new Map(Group.all.map(g=>[g.name,g])), mesh=data.mesh;
    const p=preview={project:Project,items:[],hidden:[],update:[],frame:0};
    function add(o) { scene.add(o); p.items.push(o); return o; }
    try {
        const vertices=mesh.vertices.slice(), indices=mesh.triangles.flat();
        for(const [a,b,c,d] of mesh.quads) indices.push(a,b,c,a,c,d);
        for(const patch of mesh.patches) {
            const u=Math.min(32,patch.u),v=Math.min(32,patch.v);
            for(let j=0;j<=v;j++) for(let i=0;i<=u;i++) {
                const a=vertices.length;
                vertices.push(surfacePoint(patch,i/u,j/v));
                if(i && j) indices.push(a-u-2,a-u-1,a,a-u-2,a,a-1);
            }
        }
        if(vertices.length) {
            const geo=new THREE.BufferGeometry();
            const pos=new THREE.BufferAttribute(new Float32Array(vertices.length*3),3);
            geo.setAttribute('position',pos);
            geo.setAttribute('uv',new THREE.Float32BufferAttribute(vertices.flatMap(v=>[v.uv[0],1-v.uv[1]]),2));
            geo.setIndex(indices);
            const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,alphaTest:.1});
            if(heat) {
                mat.vertexColors=true;
                geo.setAttribute('color',new THREE.Float32BufferAttribute(vertices.flatMap(v=>
                    new THREE.Color().setHSL(.66*(1-(v.weights[heat]||0)),1,.5).toArray()),3));
            } else mat.map=previewTexture(Texture.all[data.skin]);
            const obj=add(new THREE.Mesh(geo,mat));
            obj.frustumCulled=false;
            for(const m of Mesh.all.filter(m=>m.export)) {
                p.hidden.push([m.mesh,m.mesh.visible]);
                m.mesh.visible=false;
            }
            p.update.push(()=>{
                vertices.forEach((v,i)=>{
                    const q=posed(v.xyz,v.weights,map);
                    pos.setXYZ(i,q.x,q.y,q.z);
                });
                pos.needsUpdate=true;
            });
        }
        const sites=new Map();
        for(const b of data.bones) for(const [key,xyz] of Object.entries(b.locators)) {
            const position=()=>posed(xyz,{[b.name]:1},map);
            sites.set(b.name+'.'+key,position);
            const dot=add(new THREE.Mesh(new THREE.OctahedronGeometry(.45),new THREE.MeshBasicMaterial({color:0xffbf43,depthTest:false})));
            p.update.push(()=>dot.position.copy(position()));
        }
        const origin=()=>new THREE.Vector3();
        const budget={left:1024};
        p.update.push(()=>budget.left=1024);
        for(const track of data.tracks) {
            const fx=track.effect, get=sites.get(fx.locator)||origin;
            const tex=Texture.all.find(t=>t.uuid===track.texture);
            const age=()=>Modes.animate && Animation.selected?.uuid===track.animation && !/^(false|0)$/i.test(track.when?.trim())?
                localTime(track,data.timelines[track.animation],Timeline.time*20):-1;
            const opacity=t=>(fx.opacity??1)*Math.min(1,fx.fadeIn?t/fx.fadeIn:1,fx.fadeOut?(fx.duration-t)/fx.fadeOut:1);
            if(isBreath(fx) || fx.type==='particles') {
                const update=isBreath(fx)?breathPreview(add,fx,16/data.scale):particlePreview(add,fx,tex,16/data.scale);
                p.update.push(()=>{
                    const t=age();
                    update(t,t<0?null:get(),t<0?0:opacity(t),budget);
                });
                continue;
            }
            const opt={color:fx.color||'#ffffff',transparent:true,depthWrite:false,side:THREE.DoubleSide};
            if(tex) opt.map=previewTexture(tex);
            if(fx.blend==='additive') opt.blending=THREE.AdditiveBlending;
            let obj,move;
            if(fx.type==='trail') {
                const end=sites.get(fx.end);
                fail(end,'拖尾缺少结束挂点');
                const geo=new THREE.BufferGeometry(), history=[];
                const points=new THREE.BufferAttribute(new Float32Array(2*3*129),3);
                geo.setAttribute('position',points);
                const ids=[],uv=[];
                for(let i=0;i<129;i++) {
                    const k=2*i;
                    uv.push(i/128,0,i/128,1);
                    if(i) ids.push(k-2,k-1,k,k,k-1,k+1);
                }
                geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
                geo.setIndex(ids); geo.setDrawRange(0,0);
                obj=add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial(opt)));
                obj.frustumCulled=false;
                move=t=>{
                    if(t<0 || history.length && history.at(-1).t>t) history.length=0;
                    if(t<0) return;
                    if(!history.length || t>history.at(-1).t) {
                        const a=get(),b=end(), d=b.clone().sub(a).multiplyScalar(((fx.width||1)-1)/2);
                        history.push({t,a:a.sub(d),b:b.add(d)});
                    }
                    while(history.length>129 || history[0].t<t-(fx.lifetime||10)) history.shift();
                    history.forEach(({a,b},i)=>{points.setXYZ(i*2,a.x,a.y,a.z);points.setXYZ(i*2+1,b.x,b.y,b.z);});
                    geo.setDrawRange(0,6*(history.length-1)); points.needsUpdate=true;
                };
            } else {
                if(fx.type==='plane') {
                    obj=add(new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial(opt)));
                    obj.rotation.x=-Math.PI/2;
                } else {
                    delete opt.side;
                    obj=add(new THREE.Sprite(new THREE.SpriteMaterial(opt)));
                }
                const unit=16/data.scale;
                obj.scale.set(fx.width*unit,fx.height*unit,1);
                move=t=>{
                    obj.position.copy(get());
                    const angle=((fx.rotation||0)+(fx.rotationSpeed||0)*t/20)*Math.PI/180;
                    if(obj.isSprite) obj.material.rotation=angle; else obj.rotation.z=angle;
                    if(fx.type==='sprite' && opt.map) {
                        const a=fx.animation, index=Math.min(a.columns*a.rows-1,Math.floor(t*a.fps/20));
                        opt.map.repeat.set(1/a.columns,1/a.rows);
                        opt.map.offset.set((index%a.columns)/a.columns,1-(Math.floor(index/a.columns)+1)/a.rows);
                    }
                };
            }
            p.update.push(()=>{
                const t=age();
                obj.visible=t>=0;
                if(obj.visible) {
                    obj.material.opacity=opacity(t);
                    obj.material.color.set(fx.color||'#ffffff');
                    move(t);
                } else if(fx.type==='trail') move(-1);
            });
        }
        let previous=-100;
        function render(t) {
            if(p!==preview) return;
            if(Project!==p.project) return stopPreview();
            if(t-previous>=30) {
                previous=t;
                try { for(const update of p.update) update(); }
                catch(e) { stopPreview(); report(e); return; }
            }
            p.frame=requestAnimationFrame(render);
        }
        render(0);
        return p;
    } catch(e) { stopPreview(); throw e; }
}
function previewTexture(tex) {
    const t=new THREE.Texture(tex.img);
    t.magFilter=t.minFilter=THREE.NearestFilter;
    t.needsUpdate=true;
    return t;
}

function report(e) {
    Blockbench.showMessageBox({title:'CloverModel · 请检查',message:String(e.message||e).replace(/</g,'&lt;')});
}
function form(title,fields,accept) {
    const dialog=new Dialog({id:'clover_edit',title:'CloverModel · '+title,form:fields,
        onConfirm(data){
            try { accept(data); this.hide(); }
            catch(e) { report(e); return false; }
        }});
    dialog.show();
    return dialog;
}
const number=(label,value,min,max,step=.1)=>({label,type:'number',value,min,max,step});
const select=(label,options,value)=>({label,type:'select',options,value:value??Object.keys(options)[0]});
const choices=a=>Object.fromEntries(a.map(e=>[e.uuid,e.name]));
const bones=()=>choices(Group.all.filter(g=>g.export));
const findBone=id=>Group.all.find(g=>g.uuid===id);
const selectedMesh=()=>{
    fail(Mesh.selected.length===1,'请选中一个网格');
    return Mesh.selected[0];
};
function changeMesh(m,label,fn) {
    stopPreview();
    Undo.initEdit({elements:[m]});
    try { fn(); Undo.finishEdit(label); }
    catch(e) { Undo.cancelEdit(); throw e; }
}
function createElement(label,fn) {
    stopPreview();
    const elements=[];
    Undo.initEdit({elements,outliner:true,selection:true});
    try {
        const e=fn();
        elements.push(e); e.select();
        Undo.finishEdit(label); return e;
    } catch(e) { Undo.cancelEdit(); throw e; }
}
function patchForm(edit) {
    const m=edit?selectedMesh():null, s=m?.clover_patch;
    if(edit) fail(s?.type,'选中的网格没有曲面控制点');
    fail(Format.meshes && Group.all.length && Texture.all.length,'请在通用模型工程中先创建骨骼和贴图');
    const fields=edit?{}:{
        parent:select('父骨骼',bones(),Group.first_selected?.uuid),
        texture:select('蒙皮贴图',choices(Texture.all)),
        type:select('曲面类型',{bezier:'贝塞尔 4×4',spline:'样条 4×4',bilinear:'双线性 2×2'}),
        plane:select('初始平面',{xy:'竖直 XY',xz:'水平 XZ'}),
        width:number('控制网宽度（像素）',16,.01,4096),
        height:number('控制网高度（像素）',12,.01,4096)
    };
    form(edit?'修改曲面':'创建曲面',{...fields,
        u:number('U 细分',s?.u??12,1,128,1),v:number('V 细分',s?.v??8,1,128,1),
        uv:{label:'UV 范围（归一化）',type:'vector',dimensions:4,value:s?.uv?.slice()||[0,0,1,1]}
    },d=>{
        if(edit) changeMesh(m,'修改曲面参数',()=>Object.assign(s,{u:d.u,v:d.v,uv:d.uv}));
        else {
            createElement('创建曲面',()=>{
                const created=createPatch(findBone(d.parent),d.type,d.u,d.v,d.width,d.height,
                    Texture.all.find(t=>t.uuid===d.texture),d.plane);
                created.clover_patch.uv=d.uv;
                return created;
            });
        }
    });
}
function weightForm() {
    const m=selectedMesh(), keys=m.getSelectedVertices().slice();
    fail(keys.length,'请用顶点选择模式选择一个或多个顶点');
    form('绘制权重 · '+keys.length+' 个选中点',{
        bone:select('目标骨骼',bones(),m.parent.uuid),
        amount:number('目标权重',.5,0,1,.05),radius:number('线性衰减半径（像素）',0,0,1024),
        heat:{type:'checkbox',label:'应用后显示热图',value:true}
    },d=>{
        changeMesh(m,'绘制骨骼权重',()=>setWeights(m,keys,d.bone,d.amount,d.radius));
        if(d.heat) startPreview(findBone(d.bone).name);
    });
}

const kinds={billboard:'镜头光晕',plane:'地面贴图',sprite:'序列帧图集',trail:'双挂点拖尾'};
function effectTitle(fx) {
    if(isBreath(fx)) return fx.generator==='ice_breath'?'冰霜吐息':'火焰吐息';
    return fx.type==='particles'?'粒子':kinds[fx.type]||fx.type;
}
function saveTrack(index,track) {
    const cfg=settingsFor();
    const next=(cfg.tracks||[]).slice();
    if(!track) next.splice(index,1);
    else {
        const a=Animation.all.find(a=>a.uuid===track.animation), fx=track.effect;
        fail(a && track.start>=0 && track.start<a.length*20,'事件起点必须在动作范围内');
        fail(fx.type!=='trail' || (fx.locator && fx.end && fx.locator!==fx.end),'拖尾需要两个不同挂点');
        fail(fx.type==='trail' || track.texture,'请选择特效贴图');
        fail(fx.fadeIn<=fx.duration && fx.fadeOut<=fx.duration,'淡入淡出不能比特效更长');
        next[index]=track;
    }
    stopPreview();
    const timelines={...cfg.timelines};
    for(const key of Object.keys(timelines)) if(!next.some(t=>t.animation===key)) delete timelines[key];
    for(const t of next) if(timelines[t.animation])
        fail(t.start+t.effect.duration<=timelines[t.animation].period+1e-6,'轨道超出组合周期，请在可视化特效中延长周期');
    cfg.tracks=next;
    if(cfg.timelines) cfg.timelines=timelines;
    Project.saved=false;
}
function trackForm(index) {
    const tracks=settingsFor().tracks||[], old=tracks[index],fx=old?.effect||{};
    if(old && !kinds[fx.type]) return effectsPanel(index);
    const sites={'':'实体原点'};
    for(const l of Locator.all) if(l.parent instanceof Group) {
        const name=l.parent.name+'.'+l.name;
        sites[name]=name;
    }
    form('特效轨道 · 20 tick/秒',{
        animation:select('所属动作',choices(Animation.all),old?.animation||Animation.selected?.uuid),
        start:number('起点（tick）',old?.start??Math.round(Timeline.time*20),0,72000,1),
        type:select('特效类型',kinds,fx.type),
        texture:select('贴图',{'':'无纹理（仅拖尾）',...choices(Texture.all)},old?.texture),
        locator:select('挂点',sites,fx.locator||''),
        end:{...select('第二挂点',sites,fx.end||''),condition:d=>d.type==='trail'},
        lifetime:{...number('历史长度（tick）',fx.lifetime??8,1,64),condition:d=>d.type==='trail'},
        columns:{...number('列数',fx.animation?.columns??4,1,256,1),condition:d=>d.type==='sprite'},
        rows:{...number('行数',fx.animation?.rows??4,1,256,1),condition:d=>d.type==='sprite'},
        fps:{...number('帧率',fx.animation?.fps??20,.01,240),condition:d=>d.type==='sprite'},
        duration:number('时长（tick）',fx.duration??20,1,12000,1),
        width:number('宽（格）或拖尾倍率',fx.width??1,.001,256),
        height:{...number('高（格）',fx.height??1,.001,256),condition:d=>d.type!=='trail'},
        color:{label:'颜色 #RRGGBB',type:'text',value:fx.color||'#ffffff'},
        opacity:number('不透明度',fx.opacity??1,0,1,.05),
        fadeIn:number('淡入（tick）',fx.fadeIn??0,0,12000),
        fadeOut:number('淡出（tick）',fx.fadeOut??3,0,12000),
        blend:select('混合',{alpha:'透明',additive:'加法'},fx.blend),
        when:{label:'运行时条件',type:'text',value:old?.when||'true'}
    },d=>{
        fail(/^#[0-9a-f]{6}$/i.test(d.color),'颜色必须使用 #RRGGBB');
        const effect={version:1,type:d.type,locator:d.locator,duration:d.duration,width:d.width,
            opacity:d.opacity,fadeIn:d.fadeIn,fadeOut:d.fadeOut,color:d.color,blend:d.blend};
        if(d.type==='trail') Object.assign(effect,{end:d.end,lifetime:d.lifetime});
        else effect.height=d.height;
        if(d.type==='sprite') effect.animation={columns:d.columns,rows:d.rows,fps:d.fps};
        saveTrack(index,{animation:d.animation,start:d.start,texture:d.texture,when:d.when,effect});
    });
}
function timelineForm() {
    fail(Animation.all.length,'请先添加骨骼动作');
    const tracks=settingsFor().tracks||[],labels={new:'＋ 新增事件'};
    tracks.forEach((t,i)=>{
        const a=Animation.all.find(a=>a.uuid===t.animation);
        labels['track'+i]=(a?.name||'动作缺失')+'  T'+t.start+' – '+(t.start+t.effect.duration)+'  '+effectTitle(t.effect)+'  '+(t.effect.locator||'原点');
    });
    form('特效时间轴',{
        track:select('轨道',labels),
        op:select('操作',{edit:'新增或修改',jump:'跳至事件并预览',remove:'删除事件'})
    },d=>{
        const i=d.track==='new'?tracks.length:Number(d.track.slice(5));
        if(d.op==='edit') return setTimeout(()=>trackForm(i),1);
        fail(tracks[i],'请选择已有轨道');
        if(d.op==='remove') return saveTrack(i,null);
        const a=Animation.all.find(a=>a.uuid===tracks[i].animation);
        fail(a,'动作已删除');
        Modes.options.animate.select(); a.select();
        Timeline.setTime(tracks[i].start/20); Animator.preview(); startPreview();
    });
}
// One transaction per panel. The project and exported resources see changes only on Apply.
let editor;
function closeEditor() {
    if(!editor) return;
    editor.remove();
    editor=null;
    stopPreview();
}
function effectsPanel(index) {
    fail(!editor,'请先应用或取消当前编辑');
    const cfg=settingsFor(), project=Project;
    const draft=JSON.parse(JSON.stringify({tracks:cfg.tracks||[],timelines:cfg.timelines||{}}));
    let selected=draft.tracks[index];
    const a=selected?Animation.all.find(a=>a.uuid===selected.animation):Animation.selected||Animation.all[0];
    fail(a && a.length>0,'请先选择一个有时长的动作');
    const id=a.uuid, duration=a.length*20;
    const rows=()=>draft.tracks.filter(t=>t.animation===id);
    selected??=rows()[0];
    Modes.options.animate.select(); a.select();
    const sites={'':'实体原点'};
    for(const l of Locator.all) if(l.parent instanceof Group && l.export) {
        const key=l.parent.name+'.'+l.name;
        sites[key]=key;
    }
    const data=collect(cfg.id||'preview');
    const panel=document.createElement('div');
    panel.id='clover_fx';
    function el(parent,tag,text,cls) {
        const item=document.createElement(tag);
        if(text!==undefined) item.textContent=text;
        if(cls) item.className=cls;
        parent.appendChild(item);
        return item;
    }
    el(panel,'style',`
#clover_fx {position:fixed;right:14px;top:72px;z-index:18;width:min(368px,94vw);max-height:calc(100vh - 90px);display:flex;flex-direction:column;background:#202832;color:#e5edf7;border:1px solid #495566;border-radius:9px;box-shadow:0 8px 24px #0006;font-size:13px;line-height:1.45}
#clover_fx .head {padding:10px 12px;cursor:move;background:#2a3442;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:9px 9px 0 0}
#clover_fx .body {overflow:auto;padding:6px 12px}
#clover_fx .row,#clover_fx label {display:flex;align-items:center;gap:6px;margin:5px 0}
#clover_fx label>span {min-width:90px;color:#bdcde0}
#clover_fx button,#clover_fx input,#clover_fx select {font:inherit;color:inherit;flex:1;min-width:0;width:auto;max-width:100%;height:26px;background:#303d4c;border:1px solid #485768;border-radius:4px;padding:1px 5px}
#clover_fx button {cursor:pointer;white-space:nowrap}
#clover_fx button:hover,#clover_fx button.apply {background:#12796f;border-color:#46bea8}
#clover_fx input[type=range] {appearance:auto;accent-color:#55dfc6;padding:0}
#clover_fx input[type=checkbox] {flex:none;appearance:auto;display:block;width:16px;accent-color:#39c2ab}
#clover_fx input[type=color] {appearance:auto;cursor:pointer;padding:1px}
#clover_fx .lane {position:relative;background:#151c26;border-radius:3px;flex:1;height:19px;cursor:crosshair;overflow:hidden}
#clover_fx .bar {position:absolute;height:100%;background:#436ea5;color:white;cursor:grab;touch-action:none;min-width:3px;white-space:nowrap;text-align:center;border-radius:3px;font-size:12px;overflow:hidden}
#clover_fx .active {background:#1a8377}
#clover_fx .note {font-size:12px;color:#adbdcf;padding:4px 0}
#clover_fx .foot {padding:3px 12px 8px;border-top:1px solid #465363}
#clover_fx canvas {width:104px;height:104px;cursor:crosshair;touch-action:none;flex:none}
`);
    const head=el(panel,'div','Clover  /  '+a.name+'   ·   '+duration.toFixed(1)+' tick','head');
    const body=el(panel,'div',undefined,'body');
    const clock=el(body,'div',undefined,'row');
    const line=el(clock,'input'); line.type='range'; line.min=0; line.max=duration; line.step=.05; line.dataset.key='clock';
    const stamp=el(clock,'span');
    const lanes=el(body,'div'), add=el(body,'div',undefined,'row'), config=el(body,'div'), props=el(body,'div');
    const foot=el(panel,'div',undefined,'foot'), status=el(foot,'div','','note'), actions=el(foot,'div',undefined,'row');
    function message(error) {
        const combo=draft.timelines[id];
        status.style.color=error?'#ff9e84':'';
        status.textContent=error?error.message:combo && combo.period*combo.loops>duration+1e-5?
            '组合超出动作时长，动作结束或中断时会停止。':'20 tick / 秒 · 拖动色条改起点，条件由游戏求值。';
    }
    function sync() {
        if(project!==Project) return closeEditor();
        if(Animation.selected!==a || !Modes.animate) {
            if(!Animation.all.includes(a)) return closeEditor();
            stamp.textContent='返回原动作';
            return;
        }
        line.value=Timeline.time*20;
        stamp.textContent='T'+Number(line.value).toFixed(1);
    }
    function seek(t) {
        if(!Modes.animate) Modes.options.animate.select();
        if(Animation.selected!==a) a.select();
        if(!preview) refresh(true);
        Timeline.setTime(Math.max(0,Math.min(duration,t))/20);
        Animator.preview(); sync();
    }
    line.oninput=()=>seek(+line.value);
    function refresh(rebuild=false) {
        try {
            if(rebuild || !preview) startPreview('',draft,data);
            else {
                const combo=draft.timelines[id];
                if(combo) checkCycle(combo,a.name);
                for(const t of rows()) {
                    checkTrack(t,duration,effectTitle(t.effect));
                    if(combo) fail(t.start+t.effect.duration<=combo.period+1e-6,'轨道超出组合周期');
                }
            }
            message();
            return true;
        } catch(e) { message(e); return false; }
    }
    function button(parent,key,title,fn) {
        const b=el(parent,'button',title);
        b.dataset.key=key;
        b.onclick=()=>{try { fn(); } catch(e) { message(e); }};
        return b;
    }
    function drag(node,begin,move,end=()=>{}) {
        node.onpointerdown=e=>{
            if(e.button!==0) return;
            e.preventDefault(); e.stopPropagation();
            if(node.hasPointerCapture?.(e.pointerId)===false && e.isTrusted) node.setPointerCapture(e.pointerId);
            const state=begin(e);
            node.onpointermove=ev=>move(ev,state);
            node.onpointercancel=node.onpointerup=()=>{
                node.onpointermove=node.onpointerup=node.onpointercancel=null;
                end();
            };
        };
    }
    drag(head,e=>[e.clientX-panel.offsetLeft,e.clientY-panel.offsetTop],(e,[x,y])=>{
        panel.style.left=Math.max(0,Math.min(innerWidth-panel.offsetWidth,e.clientX-x))+'px';
        panel.style.top=Math.max(0,Math.min(innerHeight-panel.offsetHeight,e.clientY-y))+'px';
    });
    function field(parent,key,title,value,type,change,options) {
        const label=el(parent,'label');
        if(title) el(label,'span',title);
        const node=el(label,options?'select':'input');
        node.dataset.key=key;
        if(options) for(const [k,v] of Object.entries(options)) el(node,'option',v).value=k;
        else node.type=type;
        if(type==='checkbox') node.checked=value;
        else node.value=value;
        node.oninput=()=>change(type==='checkbox'?node.checked:node.value);
        return node;
    }
    function numeric(parent,key,title,object,prop,min,max,step='any',changed=()=>refresh(),slider=false) {
        const input=field(parent,key,title,object[prop],'number',v=>{
            if(v==='' || !input.validity.valid) return message(new Error(title+' 范围 '+min+' 至 '+max));
            object[prop]=Number(v);
            if(range) range.value=v;
            changed();
        });
        input.min=min; input.max=max; input.step=step; input.required=true;
        let range;
        if(slider) {
            range=el(input.parentNode,'input'); range.type='range'; range.min=min; range.max=max;
            range.step=.001; range.value=object[prop]; input.style.flex='0 0 80px';
            range.oninput=()=>{input.value=range.value; input.oninput();};
        }
        return input;
    }
    function paintLanes() {
        lanes.replaceChildren();
        for(const t of rows()) {
            const row=el(lanes,'div',undefined,'row');
            const title=effectTitle(t.effect);
            const pick=button(row,'pick',title,()=>choose(t));
            pick.style.flex='0 0 90px';
            const lane=el(row,'div',undefined,'lane');
            const bar=el(lane,'div','',t===selected?'bar active':'bar');
            const paint=()=>{
                bar.style.left=(100*t.start/duration)+'%';
                bar.style.width=(100*t.effect.duration/duration)+'%';
                bar.textContent='T'+t.start+'  +'+t.effect.duration;
                bar.title=title+' · '+(t.effect.locator||'原点')+' · '+bar.textContent;
            };
            paint();
            lane.onpointerdown=e=>seek(duration*(e.clientX-lane.getBoundingClientRect().left)/lane.clientWidth);
            drag(bar,e=>({x:e.clientX,start:t.start}), (e,s)=>{
                const max=Math.min(duration-.001,(draft.timelines[id]?.period??Infinity)-t.effect.duration);
                t.start=Math.max(0,Math.min(Math.floor(max),Math.round(s.start+(e.clientX-s.x)*duration/lane.clientWidth)));
                paint(); seek(t.start+1);
            },()=>{choose(t); refresh(true);});
        }
    }
    function choose(t) {
        selected=t; paintLanes(); inspector();
        if(t) seek(t.start+Math.min(7,t.effect.duration/2));
    }
    function cycle() {
        config.replaceChildren();
        const combo=draft.timelines[id];
        field(config,'combine','组合导出',!!combo,'checkbox',v=>{
            if(v) draft.timelines[id]={period:Math.min(12000,Math.max(Math.ceil(duration),...rows().map(t=>t.start+t.effect.duration))),loops:1};
            else delete draft.timelines[id];
            cycle(); refresh(true);
        });
        if(combo) {
            numeric(config,'period','周期 (tick)',combo,'period',1,12000);
            numeric(config,'loops','循环次数',combo,'loops',1,100,1);
        }
    }
    for(const kind of ['flame_breath','ice_breath','particles']) {
        button(add,kind,'＋ '+effectTitle(preset(kind)),()=>{
            fail(rows().length<32,'每个动作最多 32 条轨道');
            const fx=preset(kind), limit=Math.min(duration,draft.timelines[id]?.period??Infinity);
            const min=isBreath(fx)?2:1;
            fail(limit>=min,'动作太短，至少需要 '+min+' tick');
            const start=Math.max(0,Math.min(Math.floor(limit-min),Math.round(Timeline.time*20)));
            fx.duration=Math.min(fx.duration,limit-start); fx.fadeOut=Math.min(fx.fadeOut,fx.duration);
            const track={animation:id,start,when:'true',effect:fx};
            draft.tracks.push(track);
            choose(track); refresh(true);
        });
    }
    function direction(fx) {
        const row=el(props,'div',undefined,'row'), canvas=el(row,'canvas');
        canvas.width=canvas.height=208; canvas.dataset.key='direction';
        const area=el(row,'div'); area.style.flex='1';
        const [x,y,z]=fx.direction, degrees=180/Math.PI;
        const round=n=>Number((n*degrees).toFixed(5));
        const angles={yaw:round(Math.atan2(x,-z)),pitch:round(Math.atan2(y,Math.hypot(x,z)))};
        const yaw=numeric(area,'yaw','水平角 (°)',angles,'yaw',-180,180,'any',update);
        numeric(area,'pitch','仰角 (°)',angles,'pitch',-90,90,'any',update);
        el(area,'div','拖动圆盘改变水平方向','note');
        function draw() {
            const ctx=canvas.getContext('2d'), a=angles.yaw/degrees;
            ctx.clearRect(0,0,208,208);
            ctx.strokeStyle='#567185'; ctx.lineWidth=2;
            ctx.beginPath(); ctx.arc(104,104,78,0,Math.PI*2);
            ctx.moveTo(104,26); ctx.lineTo(104,182); ctx.moveTo(26,104); ctx.lineTo(182,104); ctx.stroke();
            ctx.fillStyle='#c9d9e4'; ctx.font='18px sans-serif'; ctx.textAlign='center';
            ctx.fillText('−Z',104,19); ctx.fillText('+Z',104,204); ctx.fillText('+X',193,110); ctx.fillText('−X',15,110);
            const u=104+78*Math.sin(a), v=104-78*Math.cos(a);
            ctx.strokeStyle=ctx.fillStyle='#5ee2c0'; ctx.lineWidth=5;
            ctx.beginPath(); ctx.moveTo(104,104); ctx.lineTo(u,v); ctx.stroke();
            ctx.beginPath(); ctx.arc(u,v,9,0,Math.PI*2); ctx.fill();
        }
        function update() {
            const a=angles.yaw/degrees,b=angles.pitch/degrees;
            fx.direction=[Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b)];
            draw();
        }
        function point(e) {
            const r=canvas.getBoundingClientRect();
            yaw.value=Math.round(Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY)*degrees*10)/10;
            yaw.oninput();
        }
        drag(canvas,point,point);
        draw();
    }
    function inspector() {
        props.replaceChildren();
        const t=selected;
        if(!t) return;
        const fx=t.effect;
        const num=(key,title,min,max,step,slider)=>numeric(props,key,title,fx,key,min,max,step,()=>{paintLanes();refresh();},slider);
        const color=(key,title,obj=fx,prop=key)=>field(props,key,title,obj[prop],'color',v=>obj[prop]=v);
        const top=el(props,'div',undefined,'row');
        el(top,'strong',effectTitle(fx));
        const del=button(top,'delete','移除轨道',()=>{
            draft.tracks.splice(draft.tracks.indexOf(t),1);
            if(!rows().length) { delete draft.timelines[id]; cycle(); }
            choose(rows()[0]); refresh(true);
        });
        del.style.flex='none'; del.style.marginLeft='auto';
        field(props,'locator','挂点',fx.locator||'','select',v=>{fx.locator=v;refresh(true);},sites);
        numeric(props,'start','起点 (tick)',t,'start',0,duration,'any',()=>{paintLanes();refresh();});
        num('duration','时长 (tick)',isBreath(fx)?2:1,12000);
        if(isBreath(fx)) {
            direction(fx);
            num('length','长度 (格)',.25,128,'any',true);
            num('startRadius','起始半径 (格)',.001,32,'any',true);
            num('endRadius','末端半径 (格)',.001,32,'any',true);
            ['核心色','中层色','外层色'].forEach((label,i)=>color('color'+i,label,fx.colors,i));
        } else if(fx.type==='particles') {
            field(props,'texture','贴图',t.texture||'','select',v=>{t.texture=v;refresh(true);},{'':'无纹理',...choices(Texture.all)});
            num('count','粒子数',1,512,1);
            num('lifetime','寿命 (tick)',.25,1200);
            num('width','粒径 (格)',.001,256);
            for(const [prop,label] of [['velocity','速度 (格/s)'],['acceleration','加速度 (格/s²)']]) {
                el(props,'div',label+'  ·  X / Y / Z','note');
                const row=el(props,'div',undefined,'row');
                for(let i=0;i<3;i++) numeric(row,prop+i,'',fx[prop],i,-1e6,1e6);
            }
            num('gravity','重力 (格/s²)',-256,256);
            num('spread','扩散 (格/s)',0,128);
            num('drag','阻力 (1/s)',0,50);
            color('color','起始色'); color('endColor','结束色');
            field(props,'blend','混合',fx.blend,'select',v=>fx.blend=v,{alpha:'透明',additive:'加法'});
        } else {
            el(props,'div','贴图、图集与拖尾的专用参数在「特效时间轴」中编辑。','note');
        }
        for(const key of ['fadeIn','fadeOut','opacity']) fx[key]??=key==='opacity'?1:0;
        num('fadeIn','淡入 (tick)',0,12000);
        num('fadeOut','淡出 (tick)',0,12000);
        num('opacity','不透明度',0,1,'any',true);
        field(props,'when','运行时条件',t.when||'true','text',v=>t.when=v.trim()||'true');
    }
    button(actions,'cancel','取消',closeEditor);
    button(actions,'apply','应用到工程',()=>{
        fail(project===Project && Animation.all.includes(a),'工程或动作已更换');
        fail(!panel.querySelector('input:invalid'),'请检查数值范围');
        const current={...collect(cfg.id||'preview'),...draft};
        filesFor(current);
        Object.assign(cfg,draft); Project.saved=false;
        closeEditor(); startPreview();
    }).className='apply';
    cycle(); paintLanes(); inspector();
    editor=panel;
    document.body.appendChild(panel);
    panel.onkeydown=e=>e.stopPropagation();
    panel.onpointerdown=e=>e.stopPropagation();
    panel.onwheel=e=>e.stopPropagation();
    refresh(true);
    function tick() {
        if(editor!==panel) return;
        sync();
        if(editor===panel) requestAnimationFrame(tick);
    }
    tick();
}
function packForm(write) {
    const cfg=settingsFor();
    form(write?'校验并导出':'检查工程',{
        id:{label:'资源 ID',type:'text',value:cfg.id||Project.name},
        idle:select('待机动作',{'':'按 idle 自动匹配',...choices(Animation.all)},cfg.idle||''),
        scale:number('模型倍率',cfg.scale??1,.001,64),
        radius:number('裁剪半径（格）',cfg.radius??16,.001,512),
        ...(write?{mode:select('写入方式',{create:'新建独立包',append:'追加新模型（禁止覆盖）',update:'备份并更新未改动的独立包'})}:{})
    },d=>{
        Object.assign(cfg,{version:1,id:idOf(d.id),idle:d.idle,scale:d.scale,radius:d.radius});
        Project.saved=false;
        if(write) return exportPack(d.id,d.mode);
        const data=collect(d.id);
        const files=filesFor(data);
        Blockbench.showQuickMessage('结构检查通过 · '+data.bones.length+' 骨骼 · '+data.animations.length+' 动作 · '+files.size+' 文件。导出时执行 Java 回读。',4000);
    });
}
function action(id,name,icon,fn) {
    const a=new Action('clover_'+id,{name:'Clover · '+name,icon,category:'tools',condition:active,
        click(){try { fail(!editor,'请先应用或取消可视化特效编辑'); fn(); } catch(e) { report(e); }}});
    tools.push(a);
    MenuBar.addAction(a,'tools');
}
BBPlugin.register('clovermodel',{
    title:'CloverModel 制作工具',author:'CloverModel',version:'0.7.0',icon:'spa',
    description:'通用模型与基岩版实体的曲面、蒙皮、挂点、技能轨道、资源导出和 Java 回读。',
    tags:['Minecraft: Bedrock Edition','Animation','Mesh'],variant:'desktop',min_version:'5.2.0',
    onload() {
        props.push(new Property(ModelProject,'object','clover_model'),
            new Property(Mesh,'object','clover_patch'),new Property(Mesh,'object','clover_weights'));
        action('surface','创建曲面','grid_on',()=>patchForm(false));
        action('patch','修改曲面细分与 UV','texture',()=>patchForm(true));
        action('bake','曲面转可编辑网格','view_in_ar',()=>{
            const m=selectedMesh();
            changeMesh(m,'烘焙 Clover 曲面',()=>bake(m));
        });
        action('weights','绘制顶点权重','brush',weightForm);
        action('heat','权重热图','gradient',()=>form('权重热图 · 蓝 0 到红 1',{
            bone:select('目标骨骼',bones())},d=>startPreview(findBone(d.bone).name)));
        action('locator','新增骨骼挂点','pin_drop',()=>form('新增挂点',{
            bone:select('父骨骼',bones(),Group.first_selected?.uuid),
            name:{type:'text',label:'挂点名',value:'anchor'},
            xyz:{type:'vector',label:'绝对位置（像素）',dimensions:3,value:Group.first_selected?.origin.slice()||[0,0,0]}
        },d=>createElement('新增挂点',()=>addLocator(findBone(d.bone),d.name,d.xyz))));
        action('timeline','特效时间轴','timeline',timelineForm);
        action('effects','可视化特效 · 吐息、粒子与组合','auto_awesome',()=>effectsPanel());
        action('preview','开始 / 关闭蒙皮与特效预览','play_circle',()=>preview?stopPreview():startPreview());
        action('check','检查工程与导出设置','fact_check',()=>packForm(false));
        action('export','导出 CloverModel 资源包','save_alt',()=>packForm(true));
        for(const key of ['close_project','select_project']) Blockbench.on(key,closeEditor);
        Blockbench.on('close_project',stopPreview);
        Blockbench.on('select_project',stopPreview);
        Blockbench.on('init_edit',stopPreview);
        window.CloverModelStudio={collect,createPatch,setWeights,addLocator,saveTrack,startPreview,stopPreview,
            exportScene(id){
                const data=collect(id);
                data.textures=data.textures.map(t=>t.toString('base64'));
                return data;
            }};
    },
    onunload() {
        closeEditor();
        for(const key of ['close_project','select_project']) Blockbench.removeListener(key,closeEditor);
        stopPreview();
        for(const key of ['close_project','select_project','init_edit']) Blockbench.removeListener(key,stopPreview);
        for(const t of tools.splice(0)) t.delete();
        for(const p of props.splice(0)) p.delete();
        delete window.CloverModelStudio;
    }
});
})();
