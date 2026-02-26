import { AfterViewInit, Component, ElementRef, QueryList, ViewChild, ViewChildren } from '@angular/core';
import {COURSES} from '../db-data';
import { Course } from './model/course';
import { CourseCardComponent } from './course-card/course-card.component';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    standalone: false
})
export class AppComponent implements AfterViewInit {
  // courses = COURSES;
    courses = [...COURSES]; // spead operator to create a new array with the same content as COURSES
    startDate = new Date(2024, 0, 1);
    title = COURSES[0].description;

    // this helps get elements from the template and use them in the component class
    // @ViewChild(CourseCardComponent)
    // card!: CourseCardComponent;

    // this is the same as above but with alias name for the template reference variable in the app.component
    @ViewChild('cardRef')
    card!: CourseCardComponent;



    // this is to get the div element with the template reference variable 'container' and use it in the component class
    @ViewChild('container')
    containerDiv!: ElementRef;

     // adding read: ElementRef to get the native element of the card component
    @ViewChild('cardRef1', {read: ElementRef})
    card1!: ElementRef;

    @ViewChildren(CourseCardComponent)
    courseCards!: QueryList<CourseCardComponent>;

  onCourseSelected(course: Course) {
    console.log("App component = button clicked", course);
    console.log("View child log", this.card);
    console.log("View child containerDiv", this.containerDiv)
    console.log("View child card1", this.card1)
  }

  ngAfterViewInit(): void {
    // the most fast time to access the view child is in the ngAfterViewInit lifecycle hook because the view is initialized and the view child is available
    console.log("View child log after view init", this.card);
    console.log("All course cards", this.courseCards);

   // this.courses[0].description = "Angular for Beginners";
   // this is not god because it mutates the original array and the change detection will not detect the change and the view will
   // not be updated, so we need to create a new array with the updated course description and assign it to the courses
   // property to trigger change detection and update the view
  }

  constructor () {

  }
}
