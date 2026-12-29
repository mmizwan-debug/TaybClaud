/* The phone app (Google Play and App Store) runs these same pages inside Capacitor. This file is the only place that talks to the phone.
   In a normal browser TaybApp is null and nothing here runs. */
(function () {
  'use strict';
  var C = window.Capacitor;
  window.TaybApp = null;
  if (!C || !C.isNativePlatform || !C.isNativePlatform() || !C.nativePromise) return;
  var AUTH = 'FirebaseAuthentication', MSG = 'FirebaseMessaging';
  function call(p, m, o) { return C.nativePromise(p, m, o || {}); }
  function listen(p, e, f) { try { C.nativeCallback(p, 'addListener', { eventName: e }, f); } catch (x) { /* plugin missing */ } }
  var platform = C.getPlatform();
  window.TaybApp = {
    platform: platform, ios: platform === 'ios',
    /** 'google' | 'apple' -> { idToken, email } ; the idToken is Firebase's, the server checks it */
    signIn: function (by) {
      return call(AUTH, by === 'apple' ? 'signInWithApple' : 'signInWithGoogle').then(function (r) {
        return call(AUTH, 'getIdToken', { forceRefresh: true }).then(function (t) { return { idToken: t.token, email: (r.user && r.user.email) || '' }; });
      });
    },
    idToken: function () { return call(AUTH, 'getIdToken').then(function (t) { return t.token; }, function () { return ''; }); },
    signOut: function () { return call(AUTH, 'signOut').catch(function () {}); },
    /** Apple asks apps to give the permission back when an account is deleted. Needs one more Apple sign-in for a fresh code. */
    revokeApple: function () { return call(AUTH, 'signInWithApple').then(function (r) { return call(AUTH, 'revokeAccessToken', { token: r.credential.authorizationCode }); }); },
    /** -> 'on' | 'denied' | 'default' */
    pushState: function () { return call(MSG, 'checkPermissions').then(function (r) { return r.receive === 'granted' ? 'on' : r.receive === 'denied' ? 'denied' : 'default'; }, function () { return 'default'; }); },
    pushOn: function () {
      return call(MSG, 'requestPermissions').then(function (r) {
        if (r.receive !== 'granted') return '';
        var ch = platform === 'android' ? call(MSG, 'createChannel', { id: 'updates', name: 'Order updates and support', importance: 4 }).catch(function () {}) : Promise.resolve();
        return ch.then(function () { return call(MSG, 'getToken'); }).then(function (t) { return t.token; });
      });
    },
    token: function () { return call(MSG, 'getToken').then(function (t) { return t.token; }, function () { return ''; }); },
    onToken: function (f) { listen(MSG, 'tokenReceived', function (e) { if (e && e.token) f(e.token); }); },
    onPush: function (f) { listen(MSG, 'notificationReceived', function (e) { f((e && e.notification) || {}); }); },
    onTap: function (f) { listen(MSG, 'notificationActionPerformed', function (e) { var d = (e && e.notification && e.notification.data) || {}; f(String(d.url || ''), String(d.side || '')); }); },
    onBack: function (f) { listen('App', 'backButton', f); },
    exit: function () { call('App', 'exitApp').catch(function () {}); }
  };
})();
