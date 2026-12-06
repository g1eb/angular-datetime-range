'use strict';

var gulp = require('gulp');
var fs = require('fs');
var path = require('path');
var Transform = require('stream').Transform;
var concat = require('gulp-concat');
var uglify = require('gulp-uglify');
var cleanCSS = require('gulp-clean-css');

// Inline each directive's HTML template: replaces templateUrl: './x.html'
// with template: '<the minified contents of x.html>', so the built file
// needs no extra requests.
function embedTemplates() {
  return new Transform({
    objectMode: true,
    transform: function (file, encoding, done) {
      if (file.isBuffer()) {
        var source = file.contents.toString().replace(
          /templateUrl:\s*(['"])([^'"]+\.html)\1/g,
          function (match, quote, url) {
            var html = fs.readFileSync(path.join(path.dirname(file.path), url), 'utf8')
              .replace(/\s+/g, ' ')
              .replace(/> </g, '><')
              .trim();
            return 'template: ' + JSON.stringify(html);
          }
        );
        file.contents = Buffer.from(source);
      }
      done(null, file);
    }
  });
}

function js() {
  return gulp.src(['src/datetime-range.js', 'src/date-range.js', 'src/time-range.js'])
    .pipe(embedTemplates())
    .pipe(uglify())
    .pipe(concat('datetime-range.min.js'))
    .pipe(gulp.dest('./dist'));
}

function css() {
  return gulp.src(['src/datetime-range.css', 'src/date-range.css', 'src/time-range.css'])
    .pipe(cleanCSS())
    .pipe(concat('datetime-range.min.css'))
    .pipe(gulp.dest('./dist'));
}

var build = gulp.parallel(js, css);

function watch() {
  return gulp.watch('src/**/*.+(js|html|css)', build);
}

exports.js = js;
exports.css = css;
exports.build = build;
exports.watch = watch;
exports.default = build;
