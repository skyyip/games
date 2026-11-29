// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-adb59eb3edde.js');self.addEventListener('install',()=>self.skipWaiting());