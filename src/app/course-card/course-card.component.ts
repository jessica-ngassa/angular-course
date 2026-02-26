import { Course } from "./../model/course";
import { NgClass, NgIf, NgStyle, NgTemplateOutlet } from "@angular/common";
import {
  AfterContentInit,
  AfterViewInit,
  Component,
  ContentChild,
  EventEmitter,
  Input,
  Output,
  TemplateRef,
} from "@angular/core";
import { CourseImageComponent } from "../course-image/course-image.component";

@Component({
  selector: "course-card",
  imports: [NgClass, NgIf, NgStyle, NgTemplateOutlet],
  templateUrl: "./course-card.component.html",
  styleUrl: "./course-card.component.css",
})
export class CourseCardComponent implements AfterViewInit {
  //required this is new feature in angular 16 to make sure that the input is
  //provided by the parent component
  @Input({
    required: true,
  })
  course!: Course;

  // @Output()
  // courseSelected = new EventEmitter<Course>();

  // this is the same as above but with alias name for the output event
  @Output("courseSelected")
  courseEmitter = new EventEmitter<Course>();

  @Input({ required: true })
  index: number = 0;

  @ContentChild(CourseImageComponent)
  courseImageComponent?: CourseImageComponent;

  @Input() noImageTpl?: TemplateRef<any>;

  onCourseViewed() {
    console.log("Card component = button clicked");
    //this.courseSelected.emit(this.course);
    this.courseEmitter.emit(this.course);
  }

  cardClasses() {
    return {
      beginner: this.course.category === "BEGINNER",
    };
  }

  cardStyles() {
    return {
      "text-decoration":
        this.course.category === "ADVANCED" ? "underline" : "none",
    };
  }

   ngAfterViewInit(): void {
    console.log("1111 Course card view init", this.courseImageComponent);
   }
}
