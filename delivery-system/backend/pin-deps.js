// pin-deps.js — run `node pin-deps.js`
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json','utf8'));
const lock = JSON.parse(fs.readFileSync('package-lock.json','utf8'));

['dependencies','devDependencies'].forEach(section=>{
  if(!pkg[section]) return;
  Object.keys(pkg[section]).forEach(name=>{
    const lockEntry = lock.dependencies && lock.dependencies[name];
    if(lockEntry && lockEntry.version){
      pkg[section][name] = lockEntry.version;
    } else {
      console.warn(`No lock entry for ${name}; leaving as-is`);
    }
  });
});

fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
console.log('package.json updated with exact versions from package-lock.json');